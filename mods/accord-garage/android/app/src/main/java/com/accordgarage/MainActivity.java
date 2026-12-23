package com.accordgarage;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

/** Shows the pages in www/ from inside the APK. Links to videos open in the browser. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout box = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFF1A2532);
        box.addView(web);
        if (Build.VERSION.SDK_INT >= 30) box.setOnApplyWindowInsetsListener((v, in) -> {   // Android 15 draws under the bars
            Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsets.CONSUMED;
        });
        setContentView(box);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);     // ticks, mileage and screen settings
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return asset(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return openOutside(r.getUrl()); }
        });
        web.addJavascriptInterface(new Bridge(), "GarageNative");
        if (b == null || web.restoreState(b) == null) web.loadUrl("https://" + HOST + "/index.html");
    }

    private boolean openOutside(Uri u) {
        if (HOST.equals(u.getHost())) return false;
        if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (Exception e) { Toast.makeText(this, "No web browser on this device", Toast.LENGTH_LONG).show(); }
        return true;
    }

    private WebResourceResponse asset(Uri u) {
        String p = u.getPath();
        if (HOST.equals(u.getHost()) && p != null && !p.contains("..")) {
            String type = p.endsWith(".html") ? "text/html" : p.endsWith(".css") ? "text/css" : p.endsWith(".woff2") ? "font/woff2" : "text/javascript";
            try { return new WebResourceResponse(type, "utf-8", getAssets().open(p.substring(1))); } catch (Exception ignored) { }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", null, null);
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    private void send(String text) {
        Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, "Accord Garage report").putExtra(Intent.EXTRA_TEXT, text);
        try { startActivity(Intent.createChooser(i, "Send the report")); }
        catch (Exception e) { Toast.makeText(this, "Couldn't open the share list. Take a photo of the report instead.", Toast.LENGTH_LONG).show(); }
    }

    private void copy(String text) {
        getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Accord Garage report", text));
    }

    /** window.GarageNative */
    private class Bridge {
        /** The report leaves the device only through the share list the owner picks from, or the clipboard. */
        @JavascriptInterface public void share(String text) { runOnUiThread(() -> send(text)); }
        @JavascriptInterface public void copyText(String text) { runOnUiThread(() -> copy(text)); }
        /** Keep the screen lit on job and roadside pages, when hands are dirty. */
        @JavascriptInterface public void keepOn(boolean on) {
            runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
    }
}
