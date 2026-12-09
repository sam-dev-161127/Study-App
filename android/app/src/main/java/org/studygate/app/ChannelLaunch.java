package org.studygate.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import java.util.ArrayList;
import java.util.List;

final class ChannelLaunch {
    static List<String> selected(SharedPreferences prefs) {
        List<String> ids=new ArrayList<>();
        for(String id:prefs.getString("channels","").trim().split("\\s+"))
            if(id.matches("UC[A-Za-z0-9_-]{22}"))ids.add(id);
        return ids;
    }
    static void open(Context context,String id) {
        Uri page=new Uri.Builder().scheme("https").authority("www.youtube.com")
            .appendPath("channel").appendPath(id).appendPath("videos").build();
        context.startActivity(new Intent(Intent.ACTION_VIEW,page).setPackage(Main.YOUTUBE)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }
}
