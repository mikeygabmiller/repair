package com.accorddash;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

/**
 * Runs in the background while the app is installed and started once.
 * Car power on (tablet starts charging)  -> wake the screen, bring the dash up, connect to the adapter.
 * Car power off for PARK_DELAY_MS        -> drop the Bluetooth link so the adapter can go to sleep.
 * The delay rides out the short power cut while the engine cranks and quick stops.
 */
public class DashService extends Service {
    static final long PARK_DELAY_MS = 60_000;
    static volatile boolean plugged;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Runnable park = () -> Ble.get(this).setWanted(false, "Car off: adapter released so it can sleep.");

    private final BroadcastReceiver power = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (Intent.ACTION_POWER_CONNECTED.equals(i.getAction())) carOn(true);
            else if (Intent.ACTION_POWER_DISCONNECTED.equals(i.getAction())) carOff();
        }
    };

    public static void start(Context c) {
        Intent i = new Intent(c, DashService.class);
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
    }

    public static boolean isPluggedNow(Context c) {
        Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        return b != null && b.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) != 0;
    }

    @Override public void onCreate() {
        super.onCreate();
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("dash", "Accord Dash running", NotificationManager.IMPORTANCE_MIN));
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(this, "dash")
                .setSmallIcon(R.drawable.ic_note)
                .setContentTitle("Accord Dash")
                .setContentText("Watching for car power")
                .setContentIntent(open)
                .setOngoing(true)
                .build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE);
        else startForeground(1, n);

        IntentFilter f = new IntentFilter();
        f.addAction(Intent.ACTION_POWER_CONNECTED);
        f.addAction(Intent.ACTION_POWER_DISCONNECTED);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(power, f, Context.RECEIVER_EXPORTED);
        else registerReceiver(power, f);

        if (isPluggedNow(this)) carOn(false); else { plugged = false; h.postDelayed(park, PARK_DELAY_MS); }
    }

    private void carOn(boolean wakeScreen) {
        plugged = true;
        h.removeCallbacks(park);
        Ble.get(this).setWanted(true, null);
        MainActivity.powerChanged();
        if (!wakeScreen) return;
        // Turn the screen on. Deprecated flags, but still the only way for a background app to do it.
        try {
            PowerManager pm = getSystemService(PowerManager.class);
            @SuppressWarnings("deprecation")
            PowerManager.WakeLock wl = pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "accorddash:wake");
            wl.acquire(5000);
        } catch (Exception ignored) { }
        // Bring the dash to the front. Android may block this from the background; if Accord Dash is
        // the home app or was on screen when the car shut off, it is already in front anyway.
        try {
            startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT));
        } catch (Exception ignored) { }
    }

    private void carOff() {
        plugged = false;
        MainActivity.powerChanged();
        h.removeCallbacks(park);
        h.postDelayed(park, PARK_DELAY_MS);
    }

    @Override public int onStartCommand(Intent i, int flags, int id) { return START_STICKY; }

    @Override public void onDestroy() {
        try { unregisterReceiver(power); } catch (Exception ignored) { }
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent i) { return null; }
}
