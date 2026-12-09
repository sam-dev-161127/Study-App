package org.studygate.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.provider.Settings;

final class Session {
    static int youtubeMode(android.content.SharedPreferences prefs){
        int configured=prefs.getInt("mode",0);
        return prefs.getBoolean("active",false)?prefs.getInt("sessionYouTubeMode",configured):configured;
    }
    static int boot(Context context) {
        return Settings.Global.getInt(context.getContentResolver(), Settings.Global.BOOT_COUNT, -1);
    }
    static long breakRemaining(Context context, SharedPreferences prefs) {
        if(prefs.contains("liveBreaks")){
            Agenda a=Agenda.read(context,prefs);
            return a.rest;
        }
        if(!prefs.getBoolean("breakUsed",false)) return 0;
        int current=boot(context);
        if(current>=0 && prefs.getInt("boot",-2)==current && prefs.contains("breakElapsed"))
            return Math.max(0,prefs.getLong("breakElapsed",0)-SystemClock.elapsedRealtime());
        return Math.max(0,prefs.getLong("breakWall",0)-System.currentTimeMillis());
    }
    static long remaining(Context context, SharedPreferences prefs) {
        int current=boot(context);
        if (current>=0 && prefs.getInt("boot",-2)==current && prefs.contains("elapsedEnd"))
            return Math.max(0,prefs.getLong("elapsedEnd",0)-SystemClock.elapsedRealtime());
        return Math.max(0,prefs.getLong("goal",prefs.getLong("unlock",0))-System.currentTimeMillis());
    }
}
