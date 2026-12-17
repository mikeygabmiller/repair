package com.accorddash;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Full-screen WebView running the Accord Dash web app from the APK (works with no internet). */
public class MainActivity extends Activity implements Ble.Listener {
    private static final String URL = "https://appassets.androidplatform.net/assets/www/index.html";
    private static WeakReference<MainActivity> current = new WeakReference<>(null);

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsOk, awakePref = true;
    private Ble ble;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        current = new WeakReference<>(this);
        ble = Ble.get(this);
        ble.setListener(this);

        web = new WebView(this);
        web.setBackgroundColor(0xFF0B0C0F);
        setContentView(web);
        hideBars();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // settings, drive log and code reads live in localStorage
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return asset(r.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !"appassets.androidplatform.net".equals(r.getUrl().getHost()); // stay inside the app
            }
        });
        web.addJavascriptInterface(new Bridge(), "AccordNative");
        web.loadUrl(URL);

        tts = new TextToSpeech(this, st -> {
            ttsOk = st == TextToSpeech.SUCCESS;
            if (ttsOk) tts.setLanguage(Locale.US);
        });

        askPermissions();
        applyScreen();
    }

    /** Serve https://appassets.androidplatform.net/assets/... from the APK's assets folder. */
    private WebResourceResponse asset(Uri u) {
        String path = u.getPath();
        if (!"appassets.androidplatform.net".equals(u.getHost()) || path == null || !path.startsWith("/assets/") || path.contains(".."))
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null); // no internet access from the page
        String f = path.substring("/assets/".length());
        String type = f.endsWith(".html") ? "text/html" : f.endsWith(".css") ? "text/css" : f.endsWith(".js") ? "text/javascript"
                : f.endsWith(".svg") ? "image/svg+xml" : f.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
        try { return new WebResourceResponse(type, "utf-8", getAssets().open(f)); }
        catch (Exception e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null); }
    }

    // ---------- permissions, then the background service ----------
    private void askPermissions() {
        List<String> need = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 31) {
            need.add(Manifest.permission.BLUETOOTH_SCAN);
            need.add(Manifest.permission.BLUETOOTH_CONNECT);
        } else need.add(Manifest.permission.ACCESS_FINE_LOCATION);
        if (Build.VERSION.SDK_INT >= 33) need.add(Manifest.permission.POST_NOTIFICATIONS);
        List<String> missing = new ArrayList<>();
        for (String p : need) if (checkSelfPermission(p) != android.content.pm.PackageManager.PERMISSION_GRANTED) missing.add(p);
        if (missing.isEmpty()) DashService.start(this);
        else requestPermissions(missing.toArray(new String[0]), 1);
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (ble.hasPerms()) DashService.start(this);
        else onState("err", "Accord Dash needs the Nearby devices (Bluetooth) permission to reach the adapter.");
    }

    // ---------- screen ----------
    /** Screen stays on only while the car powers the tablet (and the setting is on). */
    static void powerChanged() {
        MainActivity a = current.get();
        if (a != null) a.runOnUiThread(a::applyScreen);
    }

    private void applyScreen() {
        boolean on = awakePref && (DashService.plugged || DashService.isPluggedNow(this));
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { /* the dash has its own back buttons; don't leave the app */ }

    // ---------- adapter events -> web app ----------
    @Override public void onState(String st, String msg) {
        js("window.nativeObd&&nativeObd.state(" + JSONObject.quote(st) + "," + JSONObject.quote(msg == null ? "" : msg) + ")");
    }

    @Override public void onData(String t) { js("window.nativeObd&&nativeObd.rx(" + JSONObject.quote(t) + ")"); }

    private void js(String code) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); }); }

    private void showChooser() {
        if (!ble.hasPerms()) { askPermissions(); return; }
        ble.scanAll(list -> {
            if (isFinishing()) return;
            if (list == null) { onState("err", "Bluetooth is off or not allowed."); return; }
            if (list.isEmpty()) { onState("pick", "No Bluetooth adapters found. Car on and Vgate plugged in? Tap Connect to try again."); return; }
            String[] labels = new String[list.size()];
            for (int i = 0; i < list.size(); i++) {
                String[] d = list.get(i);
                labels[i] = (d[1] == null ? "(no name)" : d[1]) + "   " + d[0] + "   " + d[2] + " dBm";
            }
            new AlertDialog.Builder(this)
                    .setTitle("Pick the OBD adapter (Vgate)")
                    .setItems(labels, (dlg, i) -> {
                        String[] d = list.get(i);
                        ble.save(d[0], d[1]);
                        ble.setWanted(false, "Switching adapter…");
                        ble.setWanted(true, null);
                    })
                    .setNegativeButton("Cancel", (dlg, i) -> ble.setWanted(true, null))
                    .show();
        });
    }

    @Override protected void onDestroy() {
        if (ble != null) ble.setListener(null);
        if (tts != null) tts.shutdown();
        if (web != null) web.destroy();
        super.onDestroy();
    }

    // ---------- what the web app can call (window.AccordNative) ----------
    private class Bridge {
        @JavascriptInterface public void connect() {
            runOnUiThread(() -> { if (ble.savedAddress() == null) showChooser(); else ble.setWanted(true, null); });
        }

        @JavascriptInterface public void choose() { runOnUiThread(MainActivity.this::showChooser); }

        @JavascriptInterface public boolean write(String s) { return ble.write(s); }

        @JavascriptInterface public void speak(String s) {
            if (ttsOk) tts.speak(s, TextToSpeech.QUEUE_FLUSH, null, "warn");
        }

        @JavascriptInterface public void keepAwake(boolean on) { awakePref = on; runOnUiThread(MainActivity.this::applyScreen); }

        @JavascriptInterface public void openSettings(String which) {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent("home".equals(which) ? Settings.ACTION_HOME_SETTINGS : Settings.ACTION_SETTINGS));
                } catch (Exception e) { startActivity(new Intent(Settings.ACTION_SETTINGS)); }
            });
        }

        /** Drive-log CSV -> Downloads/AccordDash. Returns a message for the toast. */
        @JavascriptInterface public String saveFile(String name, String text) {
            byte[] data = text.getBytes(StandardCharsets.UTF_8);
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                    v.put(MediaStore.Downloads.MIME_TYPE, "text/csv");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/AccordDash");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (u == null) return "Save failed";
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(data); }
                    return "Saved to Downloads/AccordDash/" + name;
                } else {
                    File f = new File(getExternalFilesDir(null), name);
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(data); }
                    return "Saved to " + f.getAbsolutePath();
                }
            } catch (Exception e) { return "Save failed: " + e.getMessage(); }
        }
    }
}
