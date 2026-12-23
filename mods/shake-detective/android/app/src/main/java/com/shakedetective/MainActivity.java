package com.shakedetective;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/** Shows the pages in www/ and feeds them accelerometer readings and GPS speed. The math is in www/core.js. */
public class MainActivity extends Activity implements SensorEventListener, LocationListener {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsOk;
    private SensorManager sensors;
    private LocationManager gps;
    private HandlerThread thread;

    private final Object lock = new Object();
    private StringBuilder accel = new StringBuilder(), speed = new StringBuilder();
    private long t0, sensorOffset;
    private boolean haveOffset;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        sensors = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        gps = (LocationManager) getSystemService(Context.LOCATION_SERVICE);

        FrameLayout box = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFF111111);
        box.addView(web);
        if (Build.VERSION.SDK_INT >= 30) box.setOnApplyWindowInsetsListener((v, in) -> {   // Android 15 draws under the bars
            Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsets.CONSUMED;
        });
        setContentView(box);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);     // saved tests live in localStorage
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return asset(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
        });
        web.addJavascriptInterface(new Bridge(), "ShakeNative");
        web.loadUrl("https://" + HOST + "/index.html");

        tts = new TextToSpeech(this, st -> { if (st == TextToSpeech.SUCCESS) { tts.setLanguage(Locale.US); ttsOk = true; } });
    }

    private WebResourceResponse asset(Uri u) {
        String p = u.getPath();
        if (HOST.equals(u.getHost()) && p != null && !p.contains("..")) {
            String type = p.endsWith(".html") ? "text/html" : p.endsWith(".css") ? "text/css" : "text/javascript";
            try { return new WebResourceResponse(type, "utf-8", getAssets().open(p.substring(1))); } catch (Exception ignored) { }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null);
    }

    // ---------- recording ----------
    @SuppressLint("MissingPermission")
    private String startRec(boolean wantGps) {
        stopRec();
        Sensor a = sensors.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        if (a == null) return "This phone has no motion sensor.";
        synchronized (lock) { accel = new StringBuilder(); speed = new StringBuilder(); haveOffset = false; t0 = SystemClock.elapsedRealtimeNanos(); }
        thread = new HandlerThread("rec");
        thread.start();
        if (!sensors.registerListener(this, a, 5000, new Handler(thread.getLooper()))) {   // 5000 µs = 200 a second, the most without a special permission
            stopRec();
            return "The motion sensor would not start.";
        }
        if (wantGps) try {
            gps.requestLocationUpdates(LocationManager.GPS_PROVIDER, 500, 0, this, thread.getLooper());
        } catch (Exception e) { stopRec(); return "GPS would not start. Check that Location is on."; }
        runOnUiThread(() -> getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
        return "";
    }

    private void stopRec() {
        sensors.unregisterListener(this);
        gps.removeUpdates(this);
        if (thread != null) { thread.quitSafely(); thread = null; }
        runOnUiThread(() -> getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON));
    }

    @Override public void onSensorChanged(SensorEvent e) {
        synchronized (lock) {
            if (!haveOffset) {      // a few phones stamp sensor events with a different clock than GPS
                long d = SystemClock.elapsedRealtimeNanos() - e.timestamp;
                sensorOffset = Math.abs(d) > 1_000_000_000L ? d : 0;
                haveOffset = true;
            }
            double t = (e.timestamp + sensorOffset - t0) / 1e9, g = SensorManager.GRAVITY_EARTH;
            if (accel.length() > 0) accel.append(',');
            num(accel, t); accel.append(','); num(accel, e.values[0] / g); accel.append(',');
            num(accel, e.values[1] / g); accel.append(','); num(accel, e.values[2] / g);
        }
    }

    /** Plain decimal, 5 places, always with a point whatever the phone's language. */
    private static void num(StringBuilder s, double v) {
        long n = Math.round(Math.abs(v) * 100000);
        if (v < 0 && n > 0) s.append('-');
        s.append(n / 100000).append('.');
        String f = Long.toString(n % 100000);
        for (int i = f.length(); i < 5; i++) s.append('0');
        s.append(f);
    }

    @Override public void onAccuracyChanged(Sensor s, int a) { }

    @Override public void onLocationChanged(Location l) {
        if (!l.hasSpeed()) return;
        synchronized (lock) {
            if (speed.length() > 0) speed.append(',');
            num(speed, (l.getElapsedRealtimeNanos() - t0) / 1e9); speed.append(','); num(speed, l.getSpeed());
        }
    }
    // Older Android versions crash if these three are missing
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }
    @SuppressWarnings("deprecation") @Override public void onStatusChanged(String p, int s, Bundle b) { }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.appBack&&appBack()", r -> { if (!"true".equals(r)) finish(); });
    }

    @Override protected void onDestroy() {
        stopRec();
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }

    // ---------- what the page can call (window.ShakeNative) ----------
    private class Bridge {
        @JavascriptInterface public boolean hasGps() { return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED; }
        @JavascriptInterface public void askGps() {
            runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 1));
        }
        @JavascriptInterface public boolean gpsOn() { return gps.isProviderEnabled(LocationManager.GPS_PROVIDER); }
        @JavascriptInterface public String start(boolean wantGps) { return startRec(wantGps); }
        @JavascriptInterface public void stop() { stopRec(); }
        @JavascriptInterface public void speak(String s) { if (ttsOk) tts.speak(s, TextToSpeech.QUEUE_FLUSH, null, "s"); }

        /** Readings since the last call: {"a":[t,x,y,z,...],"g":[t,metersPerSecond,...]} */
        @JavascriptInterface public String poll() {
            synchronized (lock) {
                String r = "{\"a\":[" + accel + "],\"g\":[" + speed + "]}";
                accel = new StringBuilder(); speed = new StringBuilder();
                return r;
            }
        }

        @JavascriptInterface public String saveFile(String name, String text) {
            byte[] data = text.getBytes(StandardCharsets.UTF_8);
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                    v.put(MediaStore.Downloads.MIME_TYPE, "text/csv");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/ShakeDetective");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (u == null) return "Save failed";
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(data); }
                    return "Saved in Downloads, ShakeDetective folder";
                }
                File f = new File(getExternalFilesDir(null), name);
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(data); }
                return "Saved to " + f.getAbsolutePath();
            } catch (Exception e) { return "Save failed: " + e.getMessage(); }
        }
    }
}
