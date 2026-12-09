package org.studygate.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;
import org.json.*;

final class Agenda {
    final JSONArray breaks;
    final boolean auto;
    final long duration;
    long rest, taken, total, next=-1;
    int current=-1, due=-1, left;

    Agenda(JSONArray plan, boolean automatic, long study, long elapsed) {
        breaks=plan; auto=automatic; duration=study;
        for(int i=0;i<plan.length();i++) {
            JSONObject b=plan.optJSONObject(i);
            long start=automatic ? b.optLong("at")*60000+total : b.optLong("start",-1);
            long length=b.optLong("length",b.optInt("min")*60000L);
            if(start<0) {
                left++;
                if(due<0 && elapsed-taken>=b.optLong("at")*60000) due=i;
                else if(next<0) next=Math.max(0,b.optLong("at")*60000-(elapsed-taken));
                continue;
            }
            if(elapsed<start){left++;if(next<0)next=start-elapsed;}
            long spent=Math.max(0,Math.min(length,elapsed-start));
            taken+=spent;
            if(elapsed>=start && elapsed<start+length){current=i;rest=start+length-elapsed;}
            total+=length;
        }
    }
    static JSONArray parse(String value) {try{return new JSONArray(value);}catch(JSONException e){return new JSONArray();}}
    static long elapsed(Context c,SharedPreferences p) {
        if(p.getInt("boot",-2)==Session.boot(c) && p.contains("startTick"))
            return Math.max(0,SystemClock.elapsedRealtime()-p.getLong("startTick",0));
        return Math.max(0,System.currentTimeMillis()-p.getLong("startWall",System.currentTimeMillis()));
    }
    static Agenda read(Context c,SharedPreferences p){
        return new Agenda(parse(p.getString("liveBreaks","[]")),p.getBoolean("automatic",true),
            p.getInt("minutes",25)*60000L,elapsed(c,p));
    }
    static void adjust(Context c,SharedPreferences p,boolean finish) throws JSONException {
        long elapsed=elapsed(c,p);
        Agenda a=read(c,p);
        if(!p.getBoolean("active",false)||Session.remaining(c,p)<=0)return;
        if(finish && a.current>=0) {
            JSONObject b=a.breaks.getJSONObject(a.current);
            b.put("length",b.optLong("length",b.optInt("min")*60000L)-a.rest);
        } else if(!finish && a.current<0 && a.due>=0) a.breaks.getJSONObject(a.due).put("start",elapsed);
        else return;
        long left=Math.max(0,a.duration+new Agenda(a.breaks,a.auto,a.duration,elapsed).total-elapsed);
        p.edit().putString("liveBreaks",a.breaks.toString()).putLong("goal",System.currentTimeMillis()+left)
            .putLong("elapsedEnd",SystemClock.elapsedRealtime()+left).apply();
        GuardExpiry.reconcile(c);FocusWidget.refresh(c);
    }
    static void finish(Context c,SharedPreferences p,boolean completed) throws JSONException {
        if(!p.getBoolean("active",false))return;
        JSONArray history=parse(p.getString("history","[]"));
        Agenda a=read(c,p);
        long elapsed=elapsed(c,p);
        JSONObject record=new JSONObject();
        record.put("date",p.getLong("startWall",System.currentTimeMillis()-a.duration));
        record.put("subject",p.getString("liveSubject","Study"));
        record.put("name",p.getString("liveName","Focus session"));
        record.put("mode",p.getString("liveMode","Normal"));
        record.put("study",completed?a.duration:Math.min(a.duration,Math.max(0,elapsed-a.taken)));
        JSONArray rests=new JSONArray();
        long scheduledRest=0;
        for(int i=0;i<a.breaks.length();i++){
            JSONObject item=a.breaks.getJSONObject(i);
            long at=a.auto?item.getLong("at")*60000L+scheduledRest:item.optLong("start",-1);
            long length=item.optLong("length",item.getInt("min")*60000L);
            if(at<0)continue;
            scheduledRest+=length;
            long spent=Math.min(length,Math.max(0,elapsed-at));
            if(spent>0)rests.put(new JSONArray().put(at).put(spent));
        }
        record.put("restWindows",rests);
        record.put("rest",a.taken);record.put("done",completed);
        if(p.contains("initialBlocks")){
            record.put("appBlocks",p.getInt("blocks",0)-p.getInt("initialBlocks",0));
            record.put("siteBlocks",p.getInt("webBlocks",0)-p.getInt("initialWebBlocks",0));
        }
        history.put(record);
        p.edit().putString("history",history.toString()).putBoolean("active",false).apply();
        GuardExpiry.reconcile(c);FocusWidget.refresh(c);
    }
}
