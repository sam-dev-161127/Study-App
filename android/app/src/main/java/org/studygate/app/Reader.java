package org.studygate.app;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import org.json.JSONObject;
import java.net.*;
import java.io.*;
import java.util.concurrent.*;

public class Reader extends Activity {
    final ExecutorService worker = Executors.newFixedThreadPool(3);
    WebView web;
    String read(InputStream in) throws IOException {
        try (InputStream stream=in; ByteArrayOutputStream out=new ByteArrayOutputStream()) {
            byte[] buffer=new byte[8192]; int n;
            while ((n=stream.read(buffer))!=-1) {
                if (out.size()+n>1048576) throw new IOException("Feed too large");
                out.write(buffer,0,n);
            }
            return out.toString("UTF-8");
        }
    }
    public void onCreate(Bundle state) {
        super.onCreate(state);
        android.widget.FrameLayout container=new android.widget.FrameLayout(this);
        web=new WebView(this);container.addView(web);setContentView(container);
        container.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(0,i.getSystemWindowInsetTop(),0,i.getSystemWindowInsetBottom());return i;});
        getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                return r.isForMainFrame() || !"www.youtube-nocookie.com".equals(r.getUrl().getHost()) || !r.getUrl().getPath().startsWith("/embed/");
            }
            public void onPageFinished(WebView w,String url) {
                String colors=getSharedPreferences("focus",0).getString("colors","{}");
                web.evaluateJavascript("applyTheme(JSON.parse("+JSONObject.quote(colors)+"))",null);
                for(String id : getSharedPreferences("focus",0).getString("channels","").split("\\s+")) {
                    if (id.matches("UC[A-Za-z0-9_-]{22}")) worker.submit(()->load(id));
                }
            }
        });
        try { web.loadDataWithBaseURL("https://org.studygate.app/",read(getAssets().open("reader.html")),"text/html","UTF-8",null); }
        catch(IOException e) { finish(); }
    }
    @Override protected void onNewIntent(android.content.Intent intent) {
        super.onNewIntent(intent); setIntent(intent);
    }
    @Override public void onBackPressed() {
        if (getIntent().getBooleanExtra("fromYoutube",false)) {
            startActivity(new android.content.Intent(android.content.Intent.ACTION_MAIN)
                .addCategory(android.content.Intent.CATEGORY_HOME));
            finish();
        } else super.onBackPressed();
    }
    void load(String id) {
        String body="";
        try {
            HttpURLConnection c=(HttpURLConnection)new URL("https://www.youtube.com/feeds/videos.xml?channel_id="+id).openConnection();
            c.setConnectTimeout(7000); c.setReadTimeout(8000);
            try { body=read(c.getInputStream()); } finally { c.disconnect(); }
        } catch(IOException ignored) {}
        final String js="receive("+JSONObject.quote(id)+","+JSONObject.quote(body)+")";
        runOnUiThread(()->{ if(!isDestroyed() && !isFinishing()) web.evaluateJavascript(js,null); });
    }
    public void onDestroy() { worker.shutdownNow(); web.destroy(); super.onDestroy(); }
}
