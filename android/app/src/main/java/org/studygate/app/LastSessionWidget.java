package org.studygate.app;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;

/** Uses the latest recorded session and its actual study duration. */
public class LastSessionWidget extends FocusWidget {
    static void update(Context c, AppWidgetManager manager, int[] ids, JSONArray history) {
        JSONObject last = history.optJSONObject(history.length() - 1);
        String name = last == null ? "No sessions yet" : last.optString("name", "Study session");
        String hint = last == null ? "Open Statistics" : Math.round(last.optLong("study") / 60000.0)
                + " min studied · " + (last.optBoolean("done") ? "Completed" : "Incomplete");
        showSummary(c, manager, ids, R.layout.last_session_widget, name, hint, "Statistics", 45);
    }
}
