package org.studygate.app;
import java.util.*;
import org.json.*;
import org.junit.Test;
import static org.junit.Assert.*;

public class PolicyTest {
    @Test public void scheduledBreaksPreserveStudyTime() throws Exception {
        JSONArray rows=new JSONArray("[{\"at\":10,\"min\":2},{\"at\":20,\"min\":4}]");
        Agenda first=new Agenda(rows,true,30*60000,11*60000);
        assertEquals(60000,first.rest);
        Agenda second=new Agenda(rows,true,30*60000,23*60000);
        assertEquals(3*60000,second.rest);
        Agenda end=new Agenda(rows,true,30*60000,36*60000);
        assertEquals(6*60000,end.taken);
        assertEquals(0,end.rest);
    }
    @Test public void manualBreakDoesNotBeginUntilRequested() throws Exception {
        JSONArray rows=new JSONArray("[{\"at\":2,\"min\":3}]");
        Agenda due=new Agenda(rows,false,600000,180000);
        assertEquals(0,due.due);assertEquals(0,due.total);
        rows.getJSONObject(0).put("start",180000);
        assertEquals(120000,new Agenda(rows,false,600000,240000).rest);
        rows.getJSONObject(0).put("length",60000);
        assertEquals(0,new Agenda(rows,false,600000,240000).rest);
    }
    @Test public void websiteRulesUseWholeDomainBoundaries() {
        Set<String> groups=Collections.singleton("Social");
        assertEquals("",Sites.reason("https://math.school.example","school.example","example",true,groups));
        assertFalse(Sites.reason("https://school.example.evil.test","school.example","",true,groups).isEmpty());
        assertFalse(Sites.reason("https://sub.instagram.com","","",false,groups).isEmpty());
        assertEquals("",Sites.reason("https://notinstagram.com","","",false,groups));
        assertFalse(Sites.reason("file:///etc/passwd","","",false,groups).isEmpty());
    }
}
