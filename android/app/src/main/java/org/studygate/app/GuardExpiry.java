package org.studygate.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.app.admin.DevicePolicyManager;
import android.content.*;
import android.os.SystemClock;

public class GuardExpiry extends BroadcastReceiver {
    static ComponentName component(Context c) { return new ComponentName(c,RemovalAdmin.class); }
    static boolean enabled(Context c) { return c.getSystemService(DevicePolicyManager.class).isAdminActive(component(c)); }
    static void schedule(Context c,long delay) {
        PendingIntent event=PendingIntent.getBroadcast(c,17,new Intent(c,GuardExpiry.class),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
        c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,
            SystemClock.elapsedRealtime()+Math.max(1,delay),event);
    }
    static void reconcile(Context c) {
        if(!enabled(c))return;
        SharedPreferences p=c.getSharedPreferences("focus",0);
        long left=Session.remaining(c,p);
        if(p.getBoolean("active",false) && p.getBoolean("guardSession",false) && left>0) schedule(c,left);
        else c.getSystemService(DevicePolicyManager.class).removeActiveAdmin(component(c));
    }
    public void onReceive(Context context,Intent intent){reconcile(context);}
}
