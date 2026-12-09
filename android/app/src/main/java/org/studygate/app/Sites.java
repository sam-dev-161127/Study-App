package org.studygate.app;
import java.net.*;
import java.util.*;
import org.json.*;

final class Sites {
    static String host(String input){
        try {
            String s=input.trim().replaceFirst("^\\*\\.","");
            URI uri=new URI(s.contains("://")?s:"https://"+s);
            if(!"https".equalsIgnoreCase(uri.getScheme()) && !"http".equalsIgnoreCase(uri.getScheme()))return "";
            if(uri.getUserInfo()!=null || uri.getHost()==null)return "";
            String h=IDN.toASCII(uri.getHost()).toLowerCase(Locale.ROOT).replaceFirst("\\.$","");
            return h.matches("[a-z0-9-]+(\\.[a-z0-9-]+)+")?h:"";
        }catch(Exception e){return "";}
    }
    static boolean matches(String host,String rules){
        for(String word:rules.split("[,\\s]+")){
            String h=host(word);if(!h.isEmpty() && (host.equals(h)||host.endsWith("."+h)))return true;
        }return false;
    }
    static final String[][] GROUPS={
        {"Social","instagram.com facebook.com x.com tiktok.com snapchat.com threads.net reddit.com"},
        {"Games","roblox.com poki.com crazygames.com twitch.tv"},
        {"Streaming","netflix.com primevideo.com disneyplus.com hotstar.com youtube.com youtu.be"},
        {"Shopping","amazon.in amazon.com flipkart.com myntra.com ebay.com"},
        {"Short videos","tiktok.com likee.video kwai.com"},
        {"Discussion","reddit.com quora.com discord.com"},
        {"News","news.google.com timesofindia.indiatimes.com hindustantimes.com"},
        {"Dating","tinder.com bumble.com hinge.co"},
        {"Betting","bet365.com betfair.com draftkings.com"}
    };
    static String reason(String url,String allow,String deny,boolean only,Set<String> groups){
        String h=host(url);
        if(h.isEmpty()||!url.startsWith("https://"))return "Only HTTPS educational links can open here.";
        if(matches(h,allow))return "";
        if(only)return "This domain is outside your approved study sites.";
        if(matches(h,deny))return "Your blocked domains include this site.";
        for(String[] group:GROUPS)if(groups.contains(group[0])&&matches(h,group[1]))return group[0]+" restriction";
        return "";
    }
}
