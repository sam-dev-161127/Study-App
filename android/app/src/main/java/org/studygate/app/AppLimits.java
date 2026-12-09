package org.studygate.app;

import android.content.*;
import android.content.pm.*;
import android.telecom.TelecomManager;
import org.json.*;
import java.util.*;

final class AppLimits {
    private final Context context;
    private final SharedPreferences prefs;
    AppLimits(Context context) {
        this.context=context;
        prefs=context.getSharedPreferences("daily_app_timers",0);
    }
    int limit(String pkg){ return prefs.getInt("limit."+pkg,0); }
    private long midnight(long now){
        Calendar day=Calendar.getInstance();
        day.setTimeInMillis(now);
        day.set(Calendar.HOUR_OF_DAY,0); day.set(Calendar.MINUTE,0);
        day.set(Calendar.SECOND,0); day.set(Calendar.MILLISECOND,0);
        return day.getTimeInMillis();
    }
    long used(String pkg,long now){
        return prefs.getLong("date."+pkg,-1)==midnight(now)?prefs.getLong("used."+pkg,0):0;
    }
    long record(String pkg,long elapsed,long now){
        long start=midnight(now);
        long total=used(pkg,now)+Math.min(Math.max(0,elapsed),now-start);
        prefs.edit().putLong("used."+pkg,total).putLong("date."+pkg,start).apply();
        return limit(pkg)*60000L-total;
    }
    private Map<String,String> apps(){
        PackageManager pm=context.getPackageManager();
        ResolveInfo home=pm.resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),PackageManager.MATCH_DEFAULT_ONLY);
        String dialer=context.getSystemService(TelecomManager.class).getDefaultDialerPackage();
        Map<String,String> result=new TreeMap<>();
        for(ResolveInfo item:pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER),0)){
            String pkg=item.activityInfo.packageName;
            if(pkg.equals(context.getPackageName())||pkg.equals(dialer)||pkg.equals("com.android.settings")||
                pkg.equals("com.android.systemui")||(home!=null&&pkg.equals(home.activityInfo.packageName))) continue;
            result.put(pkg,item.loadLabel(pm).toString());
        }
        return result;
    }
    boolean set(String pkg,int minutes){
        if(minutes<0||minutes>1440||!apps().containsKey(pkg))return false;
        if(minutes==0)prefs.edit().remove("limit."+pkg).apply();
        else prefs.edit().putInt("limit."+pkg,minutes).apply();
        return true;
    }
    String list() throws JSONException {
        JSONArray rows=new JSONArray();
        for(Map.Entry<String,String> app:apps().entrySet()){
            String pkg=app.getKey();
            rows.put(new JSONObject().put("pkg",pkg).put("name",app.getValue()).put("limit",limit(pkg))
                .put("used",used(pkg,System.currentTimeMillis())));
        }
        return rows.toString();
    }
}
