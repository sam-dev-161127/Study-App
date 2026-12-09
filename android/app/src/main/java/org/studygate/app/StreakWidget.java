package org.studygate.app;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** Counts consecutive study days, keeping yesterday's streak until today ends. */
public class StreakWidget extends FocusWidget {
    static void update(Context c, AppWidgetManager manager, int[] ids, JSONArray history) {
        Set<LocalDate> days = new HashSet<>();
        ZoneId zone = ZoneId.systemDefault();
        for (int i = 0; i < history.length(); i++) {
            JSONObject row = history.optJSONObject(i);
            if (row != null && row.optBoolean("done") && row.optLong("study") > 0) {
                days.add(Instant.ofEpochMilli(row.optLong("date")).atZone(zone).toLocalDate());
            }
        }
        LocalDate day = LocalDate.now(zone);
        if (!days.contains(day)) day = day.minusDays(1);
        int streak = 0;
        while (days.contains(day)) {
            streak++;
            day = day.minusDays(1);
        }
        showSummary(c, manager, ids, R.layout.streak_widget, streak + (streak == 1 ? " day" : " days"),
                streak == 0 ? "Complete a focus session" : "View your progress", "Statistics", 43);
    }
}
