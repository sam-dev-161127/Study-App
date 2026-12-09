package org.studygate.app;

import android.app.AppOpsManager;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Process;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Reads Android's daily foreground-time buckets. Snapshots stay on this device. */
final class ScreenTime {
    static String report(Context context, long start) throws JSONException {
        AppOpsManager ops = context.getSystemService(AppOpsManager.class);
        if (ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(),
                context.getPackageName()) != AppOpsManager.MODE_ALLOWED) {
            return "{\"status\":\"permission\"}";
        }
        long now = System.currentTimeMillis();
        ZoneId zone = ZoneId.systemDefault();
        LocalDate today = LocalDate.now(zone);
        long first = today.withDayOfYear(1).atStartOfDay(zone).toInstant().toEpochMilli();
        if (start < first || start > now) return "{\"status\":\"unavailable\"}";
        SharedPreferences archive = context.getSharedPreferences("screen-time-days", Context.MODE_PRIVATE);
        UsageStatsManager manager = context.getSystemService(UsageStatsManager.class);
        List<UsageStats> stats = manager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, first, now);
        if (stats == null) return "{\"status\":\"unavailable\"}";
        // Replace each bucket snapshot on refresh so repeated visits never double-count it.
        Map<Long, JSONObject> buckets = new HashMap<>();
        for (UsageStats usage : stats) {
            long bucket = usage.getFirstTimeStamp();
            if (bucket < first || usage.getTotalTimeInForeground() <= 0) continue;
            JSONObject apps = buckets.computeIfAbsent(bucket, key -> new JSONObject());
            apps.put(usage.getPackageName(), usage.getTotalTimeInForeground());
        }
        SharedPreferences.Editor edit = archive.edit();
        for (String key : archive.getAll().keySet()) {
            if (Long.parseLong(key) < first) edit.remove(key);
        }
        for (Map.Entry<Long, JSONObject> entry : buckets.entrySet()) {
            edit.putString(entry.getKey().toString(), entry.getValue().toString());
        }
        edit.apply();

        Map<String, Long> totals = new HashMap<>();
        java.util.Set<LocalDate> days = new java.util.HashSet<>();
        for (Map.Entry<String, ?> entry : archive.getAll().entrySet()) {
            long bucket = Long.parseLong(entry.getKey());
            if (bucket < start || bucket > now) continue;
            days.add(Instant.ofEpochMilli(bucket).atZone(zone).toLocalDate());
            JSONObject apps = new JSONObject((String)entry.getValue());
            for (java.util.Iterator<String> it = apps.keys(); it.hasNext();) {
                String pkg = it.next();
                totals.put(pkg, totals.getOrDefault(pkg, 0L) + apps.getLong(pkg));
            }
        }
        List<String> ranked = new ArrayList<>(totals.keySet());
        ranked.sort((a,b) -> {
            int order = Long.compare(totals.get(b), totals.get(a));
            return order == 0 ? a.compareTo(b) : order;
        });
        PackageManager pm = context.getPackageManager();
        JSONArray rows = new JSONArray();
        for (String pkg : ranked) {
            String label = pkg;
            try { label = pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0)).toString(); }
            catch (PackageManager.NameNotFoundException ignored) { /* Older or removed app. */ }
            rows.put(new JSONObject().put("name", label).put("ms", totals.get(pkg)));
        }
        return new JSONObject().put("status","ok").put("days",days.size()).put("apps", rows).toString();
    }
}
