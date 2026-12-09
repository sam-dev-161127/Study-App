package org.studygate.app;
import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityEvent;
import android.content.SharedPreferences;
import java.util.Collections;
import android.content.Intent;

public class FocusService extends AccessibilityService {
    private final android.os.Handler clock=new android.os.Handler(android.os.Looper.getMainLooper());
    private String foreground;
    private AppLimits limits;
    private String tracked;
    private long since;
    private final Runnable sample=()->observeTimer(null);
    private final android.content.BroadcastReceiver screen=new android.content.BroadcastReceiver(){
        public void onReceive(android.content.Context context,Intent intent){
            if(Intent.ACTION_SCREEN_OFF.equals(intent.getAction())){settle();tracked=null;clock.removeCallbacks(sample);}
            else observeTimer(null);
        }
    };
    @Override public void onCreate(){
        super.onCreate();limits=new AppLimits(this);
        android.content.IntentFilter filter=new android.content.IntentFilter(Intent.ACTION_SCREEN_OFF);
        filter.addAction(Intent.ACTION_USER_PRESENT);filter.addAction(Intent.ACTION_SCREEN_ON);
        registerReceiver(screen,filter);
    }
    @Override protected void onServiceConnected(){super.onServiceConnected();observeTimer(null);}
    private void settle(){
        long now=android.os.SystemClock.elapsedRealtime();
        if(tracked!=null && limits.limit(tracked)>0)limits.record(tracked,now-since,System.currentTimeMillis());
        since=now;
    }
    private void observeTimer(String hint){
        settle();clock.removeCallbacks(sample);tracked=null;
        if(!getSystemService(android.os.PowerManager.class).isInteractive() ||
           getSystemService(android.app.KeyguardManager.class).isKeyguardLocked())return;
        android.view.accessibility.AccessibilityNodeInfo root=hint==null?getRootInActiveWindow():null;
        if(root!=null){if(root.getPackageName()!=null)hint=root.getPackageName().toString();root.recycle();}
        if(hint==null){clock.postDelayed(sample,1000);return;}
        int minutes=limits.limit(hint);
        if(minutes==0)return;
        long remaining=minutes*60000L-limits.used(hint,System.currentTimeMillis());
        if(remaining<=0){
            performGlobalAction(GLOBAL_ACTION_HOME);
            startActivity(new Intent(this,PauseCard.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP)
                .putExtra("package",hint).putExtra("daily",minutes));
            return;
        }
        tracked=hint;clock.postDelayed(sample,Math.min(remaining,5000));
    }
    private long lastCount, lastShortsCheck, lastShortsBack;
    private boolean exitShorts(AccessibilityEvent event,SharedPreferences prefs){
        String pkg=String.valueOf(event.getPackageName());
        boolean instagram="com.instagram.android".equals(pkg);
        if(!prefs.getBoolean(instagram?"reels":"shorts",false)||!prefs.getBoolean("active",false)
            ||Session.remaining(this,prefs)<=0||Session.breakRemaining(this,prefs)>0)return false;
        long now=android.os.SystemClock.elapsedRealtime();
        if(now-lastShortsCheck<200 && event.getEventType()==AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED)return false;
        lastShortsCheck=now;
        android.view.accessibility.AccessibilityNodeInfo root=getRootInActiveWindow();
        if(root==null)return false;
        try{
            if(!pkg.contentEquals(String.valueOf(root.getPackageName())))return false;
            String[] playerIds=instagram?new String[]{"clips_viewer_view_pager","clips_viewer_viewpager","clips_viewer_video_layout","clips_viewer_video_container"}:
                new String[]{"reel_watch_fragment_root","reel_recycler","reel_watch_player","reel_player_page_container"};
            for(String id:playerIds){
                java.util.List<android.view.accessibility.AccessibilityNodeInfo> nodes=root.findAccessibilityNodeInfosByViewId(pkg+":id/"+id);
                boolean visible=false;
                for(android.view.accessibility.AccessibilityNodeInfo node:nodes){visible|=node.isVisibleToUser();node.recycle();}
                if(visible){
                    if(now-lastShortsBack>900){lastShortsBack=now;performGlobalAction(GLOBAL_ACTION_BACK);}
                    return true;
                }
            }
        }finally{root.recycle();}
        return false;
    }
    private final Runnable check=()->enforce(getSharedPreferences("focus",MODE_PRIVATE));
    public void onInterrupt(){ clock.removeCallbacks(check); }
    public void onDestroy(){ settle();unregisterReceiver(screen);clock.removeCallbacksAndMessages(null); super.onDestroy(); }

    public void onAccessibilityEvent(AccessibilityEvent event) {
        if(event.getPackageName()==null) return;
        if(event.getEventType()==AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED)observeTimer(event.getPackageName().toString());
        boolean youtube=Main.YOUTUBE.contentEquals(event.getPackageName());
        SharedPreferences prefs=getSharedPreferences("focus",MODE_PRIVATE);
        if((youtube || "com.instagram.android".contentEquals(event.getPackageName())) && exitShorts(event,prefs))return;
        if(event.getEventType()!=AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED)return;
        String previous=foreground;
        foreground=event.getPackageName().toString();
        if(Main.YOUTUBE.equals(foreground) && !foreground.equals(previous) && Session.youtubeMode(prefs)==3
            && prefs.getBoolean("active",false) && Session.remaining(this,prefs)>0 && Session.breakRemaining(this,prefs)==0){
            long sinceLink=android.os.SystemClock.elapsedRealtime()-prefs.getLong("channelLinkTime",-10000);
            java.util.List<String> ids=ChannelLaunch.selected(prefs);
            if(!ids.isEmpty() && (sinceLink<0 || sinceLink>2500)){
                try{
                    if(ids.size()==1)ChannelLaunch.open(this,ids.get(0));
                    else startActivity(new Intent(this,Main.class).putExtra("pickStudyChannel",true)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP));
                }catch(android.content.ActivityNotFoundException ignored){}
            }
        }
        enforce(getSharedPreferences("focus",MODE_PRIVATE));
    }
    private void enforce(SharedPreferences p){
        clock.removeCallbacks(check);
        if (!p.getBoolean("active",false) || foreground==null) return;
        long rest=Session.breakRemaining(this,p);
        if(rest>0){clock.postDelayed(check,rest);return;}
        if(p.getBoolean("automatic",false)&&p.contains("liveBreaks")){
            long next=Agenda.read(this,p).next;if(next>0)clock.postDelayed(check,next);
        }
        if (Session.remaining(this,p)==0) return;
        if (Main.YOUTUBE.equals(foreground) && Session.youtubeMode(p)==2) {
            Intent library=new Intent(this,Reader.class);
            library.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            library.putExtra("fromYoutube",true);
            startActivity(library);
            return;
        }
        if (p.getStringSet("targets", Collections.emptySet()).contains(foreground)) {
            long now=android.os.SystemClock.elapsedRealtime();
            if(now-lastCount>900){
                lastCount=now;
                p.edit().putInt("blocks",p.getInt("blocks",0)+1).apply();
                startActivity(new Intent(this,PauseCard.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP).putExtra("package",foreground));
            } else performGlobalAction(GLOBAL_ACTION_HOME);
        }
    }
}
