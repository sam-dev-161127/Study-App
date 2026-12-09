package org.studygate.app;

import java.util.LinkedHashSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class ChannelIds {
    private static final Pattern CHANNEL = Pattern.compile(
        "(?:https://(?:www\\.|m\\.)?youtube\\.com/channel/)?(UC[A-Za-z0-9_-]{22})/?(?:[?][^\\s]*)?");
    static String normalize(String input) {
        LinkedHashSet<String> ids = new LinkedHashSet<>();
        for (String token : input.trim().split("[\\s,]+")) {
            Matcher match = CHANNEL.matcher(token);
            if (!match.matches()) throw new IllegalArgumentException("Use a UC channel ID or a youtube.com/channel/ link for each channel.");
            ids.add(match.group(1));
        }
        if (ids.size() > 80) throw new IllegalArgumentException("Choose up to 80 channels.");
        return String.join("\n", ids);
    }
}
