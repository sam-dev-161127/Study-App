package org.studygate.app;

import android.app.*;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.content.*;
import android.content.pm.*;
import android.net.*;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.view.accessibility.AccessibilityManager;
import android.webkit.*;
import org.json.*;
import java.io.*;
import java.util.*;

public class Main extends Activity {
    static final String YOUTUBE="com.google.android.youtube";
    SharedPreferences p;
    WebView ui;

    JSONObject pending;
    boolean ready;
    final Handler handler=new Handler(Looper.getMainLooper());
    final Runnable beat=new Runnable(){ public void run(){
        if(ready)try{
            boolean active=p.getBoolean("active",false);
            if(active && Session.remaining(Main.this,p)==0){Agenda.finish(Main.this,p,true);js("reloadState()");}
            else if(active)js("tick("+session()+")");
        }catch(JSONException ignored){}
        handler.postDelayed(this,1000);
    }};
    @Override protected void onNewIntent(Intent intent){super.onNewIntent(intent);setIntent(intent);if(ready)showRequestedChannels();}
    void showRequestedChannels(){
        String route=getIntent().getStringExtra("widgetPage");
        if("Focus".equals(route)||"Home".equals(route)||"Study".equals(route)||"Statistics".equals(route)){
            getIntent().removeExtra("widgetPage");js("go("+JSONObject.quote(route)+")");
        }
        if(getIntent().getBooleanExtra("pickStudyChannel",false)){
            getIntent().removeExtra("pickStudyChannel");js("reloadState();go('Study')");
        }
    }
    void js(String code){ui.evaluateJavascript(code,null);}
    void error(String text){runOnUiThread(()->js("notice("+JSONObject.quote(text)+")"));}
    JSONObject session() throws JSONException {
        JSONObject o=new JSONObject();boolean active=p.getBoolean("active",false);
        o.put("active",active);if(!active)return o;
        long left=Session.remaining(this,p);Agenda a=Agenda.read(this,p);
        o.put("left",left);o.put("rest",Session.breakRemaining(this,p));o.put("next",a.next);
        o.put("due",a.due);o.put("count",a.left);o.put("duration",a.duration);
        o.put("studied",Math.min(a.duration,Math.max(0,Agenda.elapsed(this,p)-a.taken)));
        o.put("subject",p.getString("liveSubject","Study"));o.put("name",p.getString("liveName","Focus session"));
        return o;
    }
    boolean dns(){
        ConnectivityManager cm=getSystemService(ConnectivityManager.class);LinkProperties l=cm.getLinkProperties(cm.getActiveNetwork());
        return l!=null && l.isPrivateDnsActive() && "family.cloudflare-dns.com".equalsIgnoreCase(l.getPrivateDnsServerName());
    }
    boolean accessible(){
        for(AccessibilityServiceInfo i:getSystemService(AccessibilityManager.class).getEnabledAccessibilityServiceList(-1))
            if(new ComponentName(this,FocusService.class).equals(ComponentName.unflattenFromString(i.getId())))return true;
        return false;
    }
    @Override public void onCreate(Bundle b){
        super.onCreate(b);p=getSharedPreferences("focus",0);ui=new WebView(this);android.widget.FrameLayout container=new android.widget.FrameLayout(this);container.addView(ui);setContentView(container);getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        container.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(0,i.getSystemWindowInsetTop(),0,i.getSystemWindowInsetBottom());return i;});
        ui.getSettings().setJavaScriptEnabled(true);ui.getSettings().setAllowContentAccess(false);
        ui.getSettings().setAllowFileAccess(false);ui.getSettings().setBlockNetworkLoads(false);
        ui.addJavascriptInterface(new Bridge(),"Device");
        ui.setWebViewClient(new WebViewClient(){
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){WebResourceResponse image=ChannelAvatar.image(Main.this,r.getUrl());
                return image!=null?image:new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));}
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
            public void onPageFinished(WebView w,String u){ready=true;js("reloadState()");showRequestedChannels();}
        });
        try{String html=asset("studio.html").replace("/*CATALOG*/",asset("catalog.js")).replace("/*APPLICATION*/",asset("studio.js")).replace("/*FONTS*/",asset("fonts.css")).replace("/*STYLES*/",asset("studio.css"));
            ui.loadDataWithBaseURL("https://studygate.invalid/",html,"text/html","UTF-8",null);
        }catch(IOException e){finish();}
    }
    String asset(String name)throws IOException{try(InputStream i=getAssets().open(name);java.util.Scanner s=new java.util.Scanner(i,"UTF-8").useDelimiter("\\A")){return s.hasNext()?s.next():"";}}
    @Override public void onResume(){super.onResume();handler.removeCallbacks(beat);handler.post(beat);if(ready)js("reloadState()");}
    @Override public void onPause(){handler.removeCallbacks(beat);super.onPause();}
    @Override public void onDestroy(){handler.removeCallbacks(beat);ui.removeJavascriptInterface("Device");ui.destroy();super.onDestroy();}
    @Override public void onBackPressed(){js("back()");}
    class Bridge {
        @JavascriptInterface public String screenTime(long start) {
            try { return ScreenTime.report(Main.this, start); }
            catch (Exception e) { return "{\"status\":\"unavailable\"}"; }
        }
        @JavascriptInterface public void openUsageAccess() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)); }
                catch (ActivityNotFoundException e) { error("Open Usage access in Android Settings."); }
            });
        }
        @JavascriptInterface public String timerApps(){try{return new AppLimits(Main.this).list();}catch(JSONException e){return "[]";}}
        @JavascriptInterface public boolean setTimer(String pkg,int minutes){return new AppLimits(Main.this).set(pkg,minutes);}
        @JavascriptInterface public void timerPermission(){runOnUiThread(()->startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));}
        @JavascriptInterface public boolean systemDark(){
            int mode=getResources().getConfiguration().uiMode;
            return (mode & android.content.res.Configuration.UI_MODE_NIGHT_MASK)==android.content.res.Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public void colors(String raw){
            try{
                JSONObject theme=new JSONObject(raw);
                int bg=android.graphics.Color.parseColor(theme.getString("bg"));
                boolean dark=theme.getBoolean("dark");
                if(!raw.equals(p.getString("colors","")))p.edit().putString("colors",raw).apply();
                runOnUiThread(()->{
                    ui.setBackgroundColor(bg);
                    ((View)ui.getParent()).setBackgroundColor(bg);
                    getWindow().getDecorView().setBackgroundColor(bg);
                    getWindow().setStatusBarColor(bg);
                    getWindow().setNavigationBarColor(bg);
                    getWindow().setStatusBarContrastEnforced(false);
                    getWindow().setNavigationBarContrastEnforced(false);
                    getWindow().getDecorView().setSystemUiVisibility(dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                });
            }catch(JSONException|IllegalArgumentException ignored){}
        }
        @JavascriptInterface public String data(){try{
            JSONObject o=new JSONObject(p.getString("studio","{}"));o.put("session",session());o.put("history",Agenda.parse(p.getString("history","[]")));
            o.put("channels",p.getString("channels",""));o.put("minutesLegacy",p.getInt("minutes",25));
            for(String key:new String[]{"shorts","reels","guardChoice"})o.put(key,p.getBoolean(key,false));
            o.put("chosen",p.getStringSet("chosen",Collections.emptySet()).size());
            o.put("permissionIntroDone",p.getBoolean("permissionIntroDone",false));o.put("dns",dns());o.put("access",accessible());o.put("adult",p.getBoolean("adult",false));o.put("ytMode",Session.youtubeMode(p));
            o.put("blocks",p.getInt("blocks",0));o.put("webBlocks",p.getInt("webBlocks",0));return o.toString();
        }catch(Exception e){return "{}";}}
        @JavascriptInterface public void save(String raw){try{
            JSONObject o=new JSONObject(raw);String ids=o.optString("channels","").trim();
            if(!ids.isEmpty())ids=ChannelIds.normalize(ids);
            SharedPreferences.Editor ed=p.edit().putString("studio",raw);
            if(!p.getBoolean("active",false)){
                int mode=o.optInt("ytMode",p.getInt("mode",0));
                if(mode>=0 && mode<=3)ed.putInt("mode",mode);
                for(String key:new String[]{"shorts","reels","guardChoice","adult"})if(o.has(key))ed.putBoolean(key,o.optBoolean(key));
                ed.putString("channels",ids).putString("allowedSites",o.optString("allow","khanacademy.org ncert.nic.in docs.python.org"))
                    .putString("deniedSites",o.optString("deny","")).putBoolean("eduOnly",o.optBoolean("eduOnly",true))
                    .putBoolean("alwaysWeb",o.optBoolean("alwaysWeb",false));
                JSONArray categories=o.optJSONArray("groups");Set<String> groups=new HashSet<>();
                if(categories!=null)for(int i=0;i<categories.length();i++)groups.add(categories.optString(i));
                ed.putStringSet("siteGroups",groups);
            }
            ed.apply();FocusWidget.refresh(Main.this);
        }catch(Exception e){error("Check your channel IDs and try again.");}}
        @JavascriptInterface public void start(String raw){runOnUiThread(()->{try{begin(new JSONObject(raw));}catch(Exception e){error("Check your session settings.");}});}
        @JavascriptInterface public void action(String kind,String arg){runOnUiThread(()->act(kind,arg));}
    }
    void begin(JSONObject cfg)throws JSONException {
        if(p.getBoolean("active",false))return;
        int mins=cfg.getInt("minutes");if(mins<1||mins>1440)throw new JSONException("Duration");
        JSONArray breaks=cfg.getJSONArray("breaks");boolean automatic=cfg.optBoolean("auto",true);int prev=0;
        for(int i=0;i<breaks.length();i++){
            JSONObject b=breaks.getJSONObject(i);int at=b.getInt("at"),len=b.getInt("min");
            if(at<=prev || at>=mins || len<1 || len>10)throw new JSONException("Breaks");
            prev=at;b.remove("start");b.remove("length");
        }
        Set<String> targets=new HashSet<>(p.getStringSet("chosen",Collections.emptySet()));
        int yt=p.getInt("mode",0);
        if(yt==3&&cfg.optBoolean("strictLessons",true))yt=2;
        if((yt==2 || yt==3) && p.getString("channels","").trim().isEmpty()){error("Choose your channels in Study first.");return;}
        if(yt==1 || yt==2 || cfg.optString("protection").equals("Exam")){
            if(yt==1 || yt==2)targets.add(YOUTUBE);
            Intent i=new Intent(Intent.ACTION_VIEW,Uri.parse("https://example.org")).addCategory(Intent.CATEGORY_BROWSABLE);
            for(ResolveInfo r:getPackageManager().queryIntentActivities(i,PackageManager.MATCH_ALL))targets.add(r.activityInfo.packageName);
        }
        if(yt==3)targets.remove(YOUTUBE);
        targets.remove(getPackageName());targets.remove("com.android.settings");targets.remove("com.android.systemui");
        String dial=getSystemService(android.telecom.TelecomManager.class).getDefaultDialerPackage();targets.remove(dial);
        for(ResolveInfo r:getPackageManager().queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),0))targets.remove(r.activityInfo.packageName);
        if((yt==3||p.getBoolean("reels",false)||p.getBoolean("shorts",false)||!targets.isEmpty())&&!accessible()){new AlertDialog.Builder(this).setTitle("Allow app blocking").setMessage("NGU uses foreground app names to apply your restrictions. When you enable Shorts or Reels blocking, NGU checks visible player controls locally during focus.").setNegativeButton("Cancel",null).setPositiveButton("Open Accessibility",(d,w)->startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))).show();return;}
        if(p.getBoolean("adult",false)&&!dns()){error("Connect the family DNS filter in Website protection.");return;}
        if(p.getBoolean("guardChoice",false)&&!GuardExpiry.enabled(this)){
            pending=cfg;Intent i=new Intent(android.app.admin.DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN).putExtra(android.app.admin.DevicePolicyManager.EXTRA_DEVICE_ADMIN,GuardExpiry.component(this));startActivityForResult(i,17);return;
        }
        long tick=SystemClock.elapsedRealtime(),wall=System.currentTimeMillis(),length=mins*60000L+new Agenda(breaks,automatic,mins*60000L,0).total;
        p.edit().putInt("initialBlocks",p.getInt("blocks",0)).putInt("initialWebBlocks",p.getInt("webBlocks",0)).putBoolean("active",true).putInt("sessionYouTubeMode",yt).putBoolean("guardSession",p.getBoolean("guardChoice",false))
            .putString("liveBreaks",breaks.toString()).putBoolean("automatic",automatic).putInt("minutes",mins)
            .putString("liveName",cfg.optString("name","Focus session")).putString("liveMode",cfg.optString("protection","Normal"))
            .putString("liveSubject",cfg.optString("subject","Study")).putLong("startWall",wall).putLong("startTick",tick)
            .putLong("elapsedEnd",tick+length).putLong("goal",wall+length).putInt("boot",Session.boot(this)).putStringSet("targets",targets).apply();
        GuardExpiry.reconcile(this);FocusWidget.refresh(this);js("reloadState();go('Focus')");
    }
    void act(String kind,String arg){try{
        switch(kind){
        case "pinWidget":{
            android.appwidget.AppWidgetManager widgets=android.appwidget.AppWidgetManager.getInstance(this);
            Class<?> type="goal".equals(arg)?GoalWidget.class:FocusWidget.class;
            if(!widgets.isRequestPinAppWidgetSupported() || !widgets.requestPinAppWidget(new ComponentName(this,type),null,null))
                error("Long-press your home screen, choose Widgets, then NGU.");
            break;
        }
        case "permissionsReviewed":p.edit().putBoolean("permissionIntroDone",true).apply();break;
        case "accessSettings":startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));break;
        case "pip":
            new AlertDialog.Builder(this).setTitle("Floating YouTube videos").setMessage("Close any playing mini-player. In YouTube app info, open Picture-in-picture and turn off Allow picture-in-picture. Android applies this setting outside study sessions too.")
                .setNegativeButton("Close",null).setPositiveButton("YouTube app info",(dialog,unused)->startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+YOUTUBE)))).show();break;
        case "dnsSettings":if(!p.getBoolean("active",false))new AlertDialog.Builder(this).setTitle("Family DNS").setMessage("Select Private DNS provider hostname and enter family.cloudflare-dns.com.").setPositiveButton("Network settings",(d,w)->startActivity(new Intent(Settings.ACTION_WIRELESS_SETTINGS))).setNegativeButton("Close",null).show();break;
        case "rules":if(!p.getBoolean("active",false))startActivity(new Intent(this,Rules.class));break;
        case "youtubeChannel":
            if(p.getBoolean("active",false) && (p.getInt("mode",0)==1 || p.getInt("mode",0)==2 || p.getStringSet("targets",Collections.emptySet()).contains(YOUTUBE))){error("YouTube is restricted for this session.");break;}
            if(!ChannelLaunch.selected(p).contains(arg)){error("Choose this channel first.");break;}
            try{ChannelLaunch.open(this,arg);p.edit().putLong("channelLinkTime",SystemClock.elapsedRealtime()).apply();}
            catch(ActivityNotFoundException e){error("Install or enable the YouTube app to open this channel.");}
            break;
        case "reader":if(p.getString("channels","").trim().isEmpty()){error("Select a channel first.");break;}startActivity(new Intent(this,Reader.class));break;
        case "web":startActivity(new Intent(this,StudyBrowser.class).putExtra("url",arg));break;
        case "break":Agenda.adjust(this,p,false);js("reloadState()");break;
        case "resume":Agenda.adjust(this,p,true);js("reloadState()");break;
        case "exit":new AlertDialog.Builder(this).setTitle("End this focus session?").setMessage("Your completed study minutes will be saved and app restrictions released.").setNegativeButton("Keep studying",null).setPositiveButton("End session",(d,w)->{try{Agenda.finish(this,p,false);js("reloadState()");}catch(JSONException e){error("Unable to save session.");}}).show();break;
        case "external":
            if(Arrays.asList("https://github.com/sam-dev-161127","https://www.instagram.com/sam.dev.161127/","https://github.com/sam-dev-161127/Study-App/releases").contains(arg))
                startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(arg)));break;
        case "wake":if("true".equals(arg))getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);break;
        case "close":moveTaskToBack(true);break;
        }
    }catch(Exception e){error("This action is unavailable on this device.");}}
    @Override protected void onActivityResult(int code,int result,Intent data){super.onActivityResult(code,result,data);
        try{if(result!=RESULT_OK)return;if(code==17&&pending!=null&&GuardExpiry.enabled(this)){JSONObject cfg=pending;pending=null;begin(cfg);}
        }catch(Exception e){error("Could not complete the request.");}}
}
