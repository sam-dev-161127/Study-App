package org.studygate.app;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;

/** Shows the earliest unfinished task. Undated tasks follow dated tasks. */
public class PlannerWidget extends FocusWidget {
    static void update(Context c, AppWidgetManager manager, int[] ids, JSONArray tasks) {
        JSONObject next = null;
        String earliest = "";
        for (int i = 0; tasks != null && i < tasks.length(); i++) {
            JSONObject task = tasks.optJSONObject(i);
            if (task == null || task.optBoolean("done")) continue;
            String due = task.optString("due");
            if (next == null || (!due.isEmpty() && (earliest.isEmpty() || due.compareTo(earliest) < 0))) {
                next = task;
                earliest = due;
            }
        }
        showSummary(c, manager, ids, R.layout.planner_widget, next == null ? "Planner is clear" : next.optString("title"),
                earliest.isEmpty() ? "Open your study planner" : "Due " + earliest, "Study", 44);
    }
}
