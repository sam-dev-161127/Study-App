package org.studygate.app;
import android.app.*;
import android.os.Bundle;
import android.content.SharedPreferences;
import android.webkit.*;
import android.widget.*;
import java.util.*;

public class StudyBrowser extends Activity {
    WebView web; EditText address; SharedPreferences p;
    String reason(String url){
        boolean active=p.getBoolean("active",false)&&Session.remaining(this,p)>0;
        boolean apply=active || p.getBoolean("alwaysWeb",false);
        if(!apply)return Sites.reason(url,"","",false,Collections.emptySet());
        boolean only=p.getBoolean("eduOnly",true)||(active && "Exam".equals(p.getString("liveMode","")));
        return Sites.reason(url,p.getString("allowedSites","khanacademy.org ncert.nic.in docs.python.org"),p.getString("deniedSites",""),only,p.getStringSet("siteGroups",Collections.emptySet()));
    }
    void blocked(String url,String why){
        p.edit().putInt("webBlocks",p.getInt("webBlocks",0)+1).apply();
        new AlertDialog.Builder(this).setTitle("Website paused").setMessage(Sites.host(url)+"\n"+why)
            .setPositiveButton("Return to study",(d,w)->finish()).setNegativeButton("Close",null).show();
    }
    void open(String url){if(!url.contains(":"))url="https://"+url.trim();String why=reason(url);if(why.isEmpty())web.loadUrl(url);else blocked(url,why);}
    public void onCreate(Bundle b){
        super.onCreate(b);p=getSharedPreferences("focus",0);LinearLayout root=new LinearLayout(this);root.setOrientation(1);setContentView(root);
        root.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(0,i.getSystemWindowInsetTop(),0,i.getSystemWindowInsetBottom());return i;});
        address=new EditText(this);address.setSingleLine();address.setHint("Study site or HTTPS address");root.addView(address);
        LinearLayout bar=new LinearLayout(this);root.addView(bar);
        for(String s:new String[]{"Back","Next","Reload","Open"}){Button btn=new Button(this);btn.setText(s);btn.setAllCaps(false);bar.addView(btn,new LinearLayout.LayoutParams(0,-2,1));btn.setOnClickListener(v->{switch(s){case "Back":if(web.canGoBack())web.goBack();break;case "Next":if(web.canGoForward())web.goForward();break;case "Reload":if(web.getUrl()!=null)open(web.getUrl());break;default:open(address.getText().toString());}});}
        web=new WebView(this);root.addView(web);web.getSettings().setAllowFileAccess(false);web.getSettings().setAllowContentAccess(false);web.getSettings().setJavaScriptEnabled(false);
        web.setDownloadListener((u,a,c,m,n)->new AlertDialog.Builder(this).setMessage("Downloads are disabled in the study browser.").setPositiveButton("OK",null).show());
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                String u=r.getUrl().toString(),why=reason(u);if(why.isEmpty())return false;
                if(r.isForMainFrame())blocked(u,why);return true;
            }
            public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                return reason(r.getUrl().toString()).isEmpty()?null:new WebResourceResponse("text/plain","utf-8",new java.io.ByteArrayInputStream(new byte[0]));
            }
            public void onPageFinished(WebView v,String u){address.setText(u);}
        });
        address.setOnEditorActionListener((v,id,e)->{open(v.getText().toString());return true;});
        String u=getIntent().getStringExtra("url");if(u!=null)open(u);
    }
    public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
    public void onDestroy(){web.destroy();super.onDestroy();}
}
