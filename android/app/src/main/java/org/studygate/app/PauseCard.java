package org.studygate.app;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.*;
import org.json.JSONObject;

public class PauseCard extends Activity {
    private JSONObject colors=new JSONObject();
    private int dp(int size){return Math.round(getResources().getDisplayMetrics().density*size);}
    private int tone(String key,String fallback){
        try{return Color.parseColor(colors.optString(key,fallback));}
        catch(IllegalArgumentException ignored){return Color.parseColor(fallback);}
    }
    private GradientDrawable shape(int color,int radius){
        GradientDrawable background=new GradientDrawable();
        background.setColor(color);background.setCornerRadius(dp(radius));return background;
    }
    private TextView label(String value,int size,int color){
        TextView t=new TextView(this);t.setGravity(Gravity.CENTER);t.setText(value);t.setTextSize(size);t.setTextColor(color);
        t.setPadding(0,dp(6),0,dp(6));return t;
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        SharedPreferences prefs=getSharedPreferences("focus",0);
        try{colors=new JSONObject(prefs.getString("colors","{}"));}catch(org.json.JSONException ignored){}
        int bg=tone("bg","#022c22"),surface=tone("surface","#123c33"),ink=tone("ink","#ffffff");
        getWindow().getDecorView().setSystemUiVisibility(colors.optBoolean("dark",true)?0:
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(bg);setContentView(scroll);
        LinearLayout frame=new LinearLayout(this);frame.setGravity(Gravity.CENTER);frame.setPadding(dp(20),dp(36),dp(20),dp(36));scroll.addView(frame);
        LinearLayout card=new LinearLayout(this);card.setGravity(Gravity.CENTER);card.setOrientation(1);
        card.setPadding(dp(20),dp(28),dp(20),dp(24));card.setBackground(shape(surface,20));frame.addView(card,-1,-2);
        String pkg=getIntent().getStringExtra("package"),name="This app";
        ImageView icon=new ImageView(this);
        try{name=getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(pkg,0)).toString();icon.setImageDrawable(getPackageManager().getApplicationIcon(pkg));}
        catch(Exception e){icon.setImageResource(getApplicationInfo().icon);}
        card.addView(icon,dp(64),dp(64));TextView title=label(name+" is paused",24,ink);title.setTypeface(Typeface.DEFAULT,Typeface.BOLD);card.addView(title);
        long minutes=(Session.remaining(this,prefs)+59999)/60000;
        int daily=getIntent().getIntExtra("daily",0);
        card.addView(label(daily>0?"You used your "+daily+" minutes for today. Your timer resets at midnight.":minutes+" "+(minutes==1?"minute":"minutes")+" left in your focus session",16,tone("muted","#c2d8ce")));
        Button back=new Button(this);back.setText(daily>0?"Open NGU":"Return to focus");back.setAllCaps(false);back.setMinHeight(dp(48));
        back.setTextColor(tone("on","#00291b"));back.setBackground(shape(tone("primary","#10b981"),14));
        LinearLayout.LayoutParams row=new LinearLayout.LayoutParams(-1,-2);row.topMargin=dp(16);card.addView(back,row);
        back.setOnClickListener(v->{startActivity(new Intent(this,Main.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP));finish();});
    }
    @Override public void onBackPressed(){startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME));finish();}
}
