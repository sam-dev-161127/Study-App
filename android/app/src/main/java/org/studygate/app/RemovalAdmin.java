package org.studygate.app;
import android.app.admin.DeviceAdminReceiver;
import android.content.Context;
import android.content.Intent;

public class RemovalAdmin extends DeviceAdminReceiver {
    @Override public void onEnabled(Context context, Intent intent) {
        GuardExpiry.schedule(context, 60000);
    }
}
