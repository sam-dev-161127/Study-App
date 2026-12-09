package org.studygate.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.webkit.WebResourceResponse;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.regex.*;

final class ChannelAvatar {
    private static final Pattern IMAGE=Pattern.compile("<meta[^>]+property=[\"']og:image[\"'][^>]+content=[\"']([^\"']+)",Pattern.CASE_INSENSITIVE);
    private static byte[] fetch(URL url,int limit)throws IOException{
        HttpURLConnection c=(HttpURLConnection)url.openConnection();
        c.setConnectTimeout(3500);c.setReadTimeout(4500);c.setInstanceFollowRedirects(false);
        try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[4096];int n;
            while(out.size()<limit && (n=in.read(buf,0,Math.min(buf.length,limit-out.size())))!=-1)out.write(buf,0,n);
            return out.toByteArray();
        } finally {c.disconnect();}
    }
    static WebResourceResponse image(Context context,Uri uri){
        if(!"https".equals(uri.getScheme())||!"studygate.invalid".equals(uri.getHost())||uri.getPath()==null||!uri.getPath().matches("/avatar/UC[A-Za-z0-9_-]{22}"))return null;
        File file=new File(context.getCacheDir(),uri.getLastPathSegment()+".avatar");
        try{
            if(!file.exists()){
                String page=new String(fetch(new URL("https://www.youtube.com/channel/"+uri.getLastPathSegment()),800000),StandardCharsets.UTF_8);
                Matcher m=IMAGE.matcher(page);if(!m.find())throw new IOException();
                URL url=new URL(m.group(1).replace("&amp;","&"));
                if(!"https".equals(url.getProtocol())||!(url.getHost().endsWith(".ggpht.com")||url.getHost().endsWith(".googleusercontent.com")||url.getHost().endsWith(".ytimg.com")))throw new IOException();
                byte[] bytes=fetch(url,512000);Bitmap bmp=BitmapFactory.decodeByteArray(bytes,0,bytes.length);if(bmp==null)throw new IOException();
                File tmp=File.createTempFile("avatar",null,context.getCacheDir());
                try(FileOutputStream out=new FileOutputStream(tmp)){Bitmap.createScaledBitmap(bmp,80,80,true).compress(Bitmap.CompressFormat.PNG,100,out);}
                if(!tmp.renameTo(file))tmp.delete();
            }
            return new WebResourceResponse("image/png",null,new FileInputStream(file));
        }catch(IOException|RuntimeException e){return new WebResourceResponse("image/png",null,new ByteArrayInputStream(new byte[0]));}
    }
}
