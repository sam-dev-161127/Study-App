package org.studygate.app;

import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.os.SystemClock;
import android.view.View;
import android.widget.RemoteViews;
import org.json.*;
import java.util.Calendar;

public class FocusWidget extends AppWidgetProvider {
    @Override public void onUpdate(Context c,AppWidgetManager manager,int[] ids){refresh(c);}
    @Override public void onDisabled(Context c){refresh(c);}
    @Override public void onReceive(Context c,Intent intent){
        if("org.studygate.WIDGET_REFRESH".equals(intent.getAction()))refresh(c);
        else super.onReceive(c,intent);
    }
    static void refresh(Context c){
        AppWidgetManager manager=AppWidgetManager.getInstance(c);
        int[] clocks=manager.getAppWidgetIds(new ComponentName(c,FocusWidget.class));
        int[] goals=manager.getAppWidgetIds(new ComponentName(c,GoalWidget.class));
        int[] streaks=manager.getAppWidgetIds(new ComponentName(c,StreakWidget.class));
        int[] tasks=manager.getAppWidgetIds(new ComponentName(c,PlannerWidget.class));
        int[] sessions=manager.getAppWidgetIds(new ComponentName(c,LastSessionWidget.class));
        AlarmManager alarms=c.getSystemService(AlarmManager.class);
        PendingIntent alarm=PendingIntent.getBroadcast(c,46,new Intent(c,FocusWidget.class)
            .setAction("org.studygate.WIDGET_REFRESH"),PendingIntent.FLAG_IMMUTABLE);
        if(clocks.length+goals.length+streaks.length+tasks.length+sessions.length==0){alarms.cancel(alarm);return;}
        SharedPreferences prefs=c.getSharedPreferences("focus",0);
        JSONObject config;
        try{config=new JSONObject(prefs.getString("studio","{}"));}catch(JSONException e){config=new JSONObject();}
        long left=prefs.getBoolean("active",false)?Session.remaining(c,prefs):0;
        Calendar midnight=Calendar.getInstance();
        midnight.set(Calendar.HOUR_OF_DAY,0);midnight.set(Calendar.MINUTE,0);midnight.set(Calendar.SECOND,0);midnight.set(Calendar.MILLISECOND,0);
        long start=midnight.getTimeInMillis();
        midnight.add(Calendar.DATE,1);
        long delay=Math.max(1000,midnight.getTimeInMillis()-System.currentTimeMillis());
        if(clocks.length>0){
            RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.focus_widget);
            v.setTextViewText(R.id.widget_value,config.optInt("minutes",25)+" min");
            v.setViewVisibility(R.id.widget_value,left>0?View.GONE:View.VISIBLE);
            v.setViewVisibility(R.id.widget_clock,left>0?View.VISIBLE:View.GONE);
            long rest=left>0?Session.breakRemaining(c,prefs):0;
            if(left>0){
                long countdown=rest>0?rest:left;
                v.setChronometerCountDown(R.id.widget_clock,true);
                v.setChronometer(R.id.widget_clock,SystemClock.elapsedRealtime()+countdown,null,true);
                delay=Math.min(delay,countdown);
                Agenda agenda=Agenda.read(c,prefs);
                if(agenda.auto && agenda.next>0)delay=Math.min(delay,agenda.next);
            }
            v.setTextViewText(R.id.widget_hint,rest>0?"Study break":left>0?prefs.getString("liveSubject","In focus"):"Open Focus");
            link(c,v,"Focus",41);manager.updateAppWidget(clocks,v);
        }
        if(goals.length>0){
            long study=0;
            JSONArray history=Agenda.parse(prefs.getString("history","[]"));
            for(int i=0;i<history.length();i++){
                JSONObject row=history.optJSONObject(i);
                if(row!=null && row.optLong("date")>=start)study+=row.optLong("study");
            }
            if(left==0 && prefs.getBoolean("active",false) && prefs.getLong("startWall",0)>=start)study+=prefs.getInt("minutes",25)*60000L;
            int minutes=Math.round(study/60000f),goal=Math.max(1,config.optInt("goal",90));
            RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.goal_widget);
            v.setTextViewText(R.id.widget_value,minutes+" / "+goal+" min");
            v.setProgressBar(R.id.widget_progress,goal,Math.min(goal,minutes),false);
            v.setTextViewText(R.id.widget_hint,minutes>=goal?"Daily goal reached":"Recorded today");
            link(c,v,"Home",42);manager.updateAppWidget(goals,v);
        }
        JSONArray history=Agenda.parse(prefs.getString("history","[]"));
        if(streaks.length>0) StreakWidget.update(c,manager,streaks,history);
        if(tasks.length>0) PlannerWidget.update(c,manager,tasks,config.optJSONArray("tasks"));
        if(sessions.length>0) LastSessionWidget.update(c,manager,sessions,history);
        if(left>0)delay=Math.min(delay,left);
        alarms.set(AlarmManager.ELAPSED_REALTIME,SystemClock.elapsedRealtime()+Math.max(1000,delay),alarm);
    }
    static void showSummary(Context c,AppWidgetManager manager,int[] ids,int layout,String value,String hint,String page,int linkId){
        RemoteViews views = new RemoteViews(c.getPackageName(),layout);
        views.setTextViewText(R.id.widget_value,value);
        views.setTextViewText(R.id.widget_hint,hint);
        link(c,views,page,linkId);
        manager.updateAppWidget(ids,views);
    }
    private static void link(Context c,RemoteViews v,String page,int id){
        Intent open=new Intent(c,Main.class).putExtra("widgetPage",page)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(R.id.widget_body,PendingIntent.getActivity(c,id,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
    }
}
