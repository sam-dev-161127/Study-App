package org.studygate.app;

import android.app.*;
import android.graphics.drawable.GradientDrawable;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.content.*;
import android.content.pm.*;
import android.graphics.*;
import android.net.*;
import android.os.Bundle;
import android.provider.Settings;
import android.telecom.TelecomManager;
import android.view.*;
import android.view.accessibility.AccessibilityManager;
import android.widget.*;
import java.util.*;

public class Rules extends Activity {
    static final String YOUTUBE="com.google.android.youtube", FAMILY="family.cloudflare-dns.com";
    SharedPreferences prefs;
    LinearLayout page;
    int INK=0xff281f3a, ACCENT=0xff6440a4, LIGHT=0xffeee6fb;
    int background=0xfff7f4fa, surface=0xffffffff, onAccent=0xffffffff;
    boolean dark;
    int color(org.json.JSONObject theme,String key,int fallback){
        try{return Color.parseColor(theme.getString(key));}catch(Exception ignored){return fallback;}
    }
    LinearLayout form;
    Spinner mode;
    @Override protected void onPause() {
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (active()) draw();
    }
    Switch adult, guard, shorts;
    Set<String> chosen;
    Button picker;
    final Map<String,String> apps=new LinkedHashMap<>();
    boolean active() { return prefs.getBoolean("active",false); }
    int dp(int n) { return Math.round(getResources().getDisplayMetrics().density*n); }
    public void onCreate(Bundle state) {
        try{
            org.json.JSONObject theme=new org.json.JSONObject(getSharedPreferences("focus",0).getString("colors","{}"));
            dark=theme.optBoolean("dark");
            if(dark)setTheme(android.R.style.Theme_Material_NoActionBar);
            INK=color(theme,"ink",INK);ACCENT=color(theme,"primary",ACCENT);LIGHT=color(theme,"soft",LIGHT);
            background=color(theme,"bg",background);surface=color(theme,"surface",surface);onAccent=color(theme,"on",onAccent);
        }catch(org.json.JSONException ignored){}
        super.onCreate(state);
        prefs=getSharedPreferences("focus",0);
        chosen=new HashSet<>(prefs.getStringSet("chosen",Collections.emptySet()));
        Intent launch=new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        List<ResolveInfo> launchers=getPackageManager().queryIntentActivities(launch,0);
        launchers.sort(new ResolveInfo.DisplayNameComparator(getPackageManager()));
        for(ResolveInfo r:launchers) if(!protectedApp(r.activityInfo.packageName)) apps.put(r.activityInfo.packageName,r.loadLabel(getPackageManager()).toString());
        draw();
    }
    boolean protectedApp(String pkg) {
        ResolveInfo home=getPackageManager().resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME),PackageManager.MATCH_DEFAULT_ONLY);
        return pkg.equals(getPackageName()) || pkg.equals("com.android.settings") || pkg.equals("com.android.systemui")
            || pkg.equals(getSystemService(TelecomManager.class).getDefaultDialerPackage())
            || (home!=null && pkg.equals(home.activityInfo.packageName));
    }
    TextView label(String text,int size) {
        TextView t=new TextView(this); t.setText(text); t.setTextSize(size); t.setTextColor(INK); t.setPadding(0,dp(10),0,dp(6)); form.addView(t); return t;
    }
    Button button(String s,Runnable action) {
        Button b=new Button(this); b.setAllCaps(false); b.setText(s); form.addView(b); b.setOnClickListener(v->action.run()); return b;
    }
    Switch toggle(String s,String key) {
        Switch v=new Switch(this); v.setText(s); v.setTextColor(INK); v.setThumbTintList(new android.content.res.ColorStateList(new int[][]{new int[]{android.R.attr.state_checked},new int[]{}},new int[]{ACCENT,Color.GRAY})); v.setMinHeight(dp(54)); v.setChecked(prefs.getBoolean(key,false)); form.addView(v);return v;
    }
    GradientDrawable rounded(int color,int radius) {
        GradientDrawable shape=new GradientDrawable();
        shape.setColor(color); shape.setCornerRadius(dp(radius)); return shape;
    }
    void card(int color) {
        form=new LinearLayout(this); form.setOrientation(LinearLayout.VERTICAL);
        form.setBackground(rounded(color,22)); form.setPadding(dp(18),dp(12),dp(18),dp(16));
        LinearLayout.LayoutParams box=new LinearLayout.LayoutParams(-1,-2);
        box.bottomMargin=dp(14); page.addView(form,box);
    }
    void style(Button b,int color,int foreground) {
        b.setBackgroundTintList(null);
        b.setBackground(new android.graphics.drawable.RippleDrawable(
            android.content.res.ColorStateList.valueOf(0x336440a4),rounded(color,14),null));
        b.setTextColor(foreground); b.setMinHeight(dp(48)); b.setMinimumWidth(0); b.setMinWidth(0);
        b.setPadding(dp(8),dp(4),dp(8),dp(4));
    }
    void draw() {
        if(active()){finish();return;}

        ScrollView scroll=new ScrollView(this);
        scroll.setBackgroundColor(background); scroll.setFillViewport(true);
        page=new LinearLayout(this); page.setOrientation(1); page.setPadding(dp(18),dp(12),dp(18),dp(24));
        scroll.addView(page);setContentView(scroll);
        scroll.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(0,i.getSystemWindowInsetTop(),0,i.getSystemWindowInsetBottom());return i;});
        getWindow().getDecorView().setSystemUiVisibility(dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        form=page;
        label("Distractions",30);
        picker=button("Choose distraction apps ("+chosen.size()+")",this::pick);
        style(picker,LIGHT,INK);
        if(!opened){opened=true;pick();}
    }
    boolean opened;
    void pick() { pick(chosen); }
    void pick(Set<String> initial) {
        Set<String> selected=new HashSet<>(initial);
        LinearLayout panel=new LinearLayout(this);panel.setOrientation(1);panel.setBackgroundColor(surface);panel.setPadding(dp(14),dp(6),dp(14),0);
        EditText query=new EditText(this);query.setSingleLine();query.setHint("Search installed apps");query.setTextColor(INK);query.setHintTextColor(INK);query.setBackgroundTintList(android.content.res.ColorStateList.valueOf(ACCENT));panel.addView(query);
        LinearLayout actions=new LinearLayout(this);panel.addView(actions);
        ListView list=new ListView(this);panel.addView(list,new LinearLayout.LayoutParams(-1,dp(290)));
        list.setChoiceMode(ListView.CHOICE_MODE_MULTIPLE);
        List<String> visible=new ArrayList<>();
        ArrayAdapter<String> adapter=new ArrayAdapter<String>(this,android.R.layout.simple_list_item_multiple_choice,visible){
            public View getView(int position,View recycled,ViewGroup parent){
                CheckedTextView row=(CheckedTextView)super.getView(position,recycled,parent);
                String pkg=getItem(position);row.setText(apps.get(pkg));row.setTextColor(INK);row.setBackgroundColor(surface);row.setCheckMarkTintList(android.content.res.ColorStateList.valueOf(ACCENT));
                android.graphics.drawable.Drawable icon;
                try{icon=getPackageManager().getApplicationIcon(pkg);}catch(PackageManager.NameNotFoundException gone){icon=getPackageManager().getDefaultActivityIcon();}
                icon=icon.mutate();icon.setBounds(0,0,dp(32),dp(32));row.setCompoundDrawablesRelative(icon,null,null,null);row.setCompoundDrawablePadding(dp(12));return row;
            }};
        list.setAdapter(adapter);
        Runnable refresh=()->{
            visible.clear();String term=query.getText().toString().trim().toLowerCase(Locale.ROOT);
            for(String pkg:apps.keySet())if((pkg+" "+apps.get(pkg)).toLowerCase(Locale.ROOT).contains(term))visible.add(pkg);
            list.clearChoices();adapter.notifyDataSetChanged();
            for(int i=0;i<visible.size();i++)list.setItemChecked(i,selected.contains(visible.get(i)));
        };
        for(String text:new String[]{"Select visible","Clear visible"}){
            Button btn=new Button(this);btn.setText(text);btn.setAllCaps(false);style(btn,LIGHT,INK);actions.addView(btn,new LinearLayout.LayoutParams(0,-2,1));
            btn.setOnClickListener(v->{if(text.startsWith("Select"))selected.addAll(visible);else selected.removeAll(visible);refresh.run();});
        }
        query.addTextChangedListener(new android.text.TextWatcher(){
            public void beforeTextChanged(CharSequence s,int a,int n,int z){}
            public void onTextChanged(CharSequence s,int a,int n,int z){refresh.run();}
            public void afterTextChanged(android.text.Editable e){}
        });
        list.setOnItemClickListener((a,v,index,id)->{String pkg=visible.get(index);if(list.isItemChecked(index))selected.add(pkg);else selected.remove(pkg);});
        refresh.run();
        TextView title=new TextView(this);title.setText("Choose distraction apps");title.setTextSize(21);title.setTextColor(INK);title.setPadding(dp(20),dp(16),dp(16),dp(8));
        AlertDialog dialog=new AlertDialog.Builder(this).setCustomTitle(title).setView(panel).setNegativeButton("Cancel",null).setPositiveButton("Save",(d,w)->{
            if(!active())prefs.edit().putStringSet("chosen",new HashSet<>(selected)).apply();finish();
        }).create();
        dialog.setOnDismissListener(v->finish());
        dialog.show();
        dialog.getWindow().setBackgroundDrawable(rounded(surface,18));
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setTextColor(INK);
        dialog.getButton(AlertDialog.BUTTON_NEGATIVE).setTextColor(INK);
    }
    void message(String s) {new AlertDialog.Builder(this).setMessage(s).setPositiveButton("OK",null).show();}
    boolean familyDns() {
        ConnectivityManager cm=getSystemService(ConnectivityManager.class);
        LinkProperties link=cm.getLinkProperties(cm.getActiveNetwork());
        return link!=null && link.isPrivateDnsActive() && FAMILY.equalsIgnoreCase(link.getPrivateDnsServerName());
    }
    boolean serviceReady() {
        for(AccessibilityServiceInfo s:getSystemService(AccessibilityManager.class).getEnabledAccessibilityServiceList(AccessibilityServiceInfo.FEEDBACK_ALL_MASK))
            if(new ComponentName(this,FocusService.class).equals(ComponentName.unflattenFromString(s.getId()))) return true;
        return false;
    }
    void finishExpiredSession(){finish();}
}
