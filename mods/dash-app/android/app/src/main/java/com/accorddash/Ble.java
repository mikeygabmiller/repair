package com.accorddash;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanFilter;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;

import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * BLE serial link to the ELM327 adapter (Vgate iCar Pro).
 * The ELM327 protocol itself (AT commands, OBD PIDs) stays in the web app; this class only
 * finds the adapter, keeps it connected, sends text and hands back what the adapter replies.
 * Everything runs on the main thread (BLE callbacks are posted to it).
 */
@SuppressLint("MissingPermission") // every entry point checks hasPerms() first
public class Ble {
    public interface Listener { void onState(String state, String msg); void onData(String text); }
    public interface PickResult { void done(List<String[]> found); } // {address, name, rssi}

    private static final UUID CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    // Serial-style services used by ELM327 BLE adapters; tried first (Vgate: FFF0, COMMUNITY)
    private static final String[] PREFERRED = {"0000fff0", "0000ffe0", "000018f0", "0000ffb0", "e7810a71"};
    private static final long SCAN_WINDOW_MS = 20000, RETRY_MS = 5000;

    private static Ble inst;
    public static synchronized Ble get(Context c) { if (inst == null) inst = new Ble(c.getApplicationContext()); return inst; }

    private final Context ctx;
    private final Handler h = new Handler(Looper.getMainLooper());
    private final Handler pickH = new Handler(Looper.getMainLooper()); // not cleared by teardown()
    private final SharedPreferences prefs;
    private final ArrayDeque<byte[]> queue = new ArrayDeque<>();
    private Listener listener;
    private BluetoothGatt gatt;
    private BluetoothGattCharacteristic rx, tx;
    private ScanCallback findCb;
    private boolean wanted, writing;
    private volatile boolean ready;
    private String lastState = "idle", lastMsg = "Not connected.";

    private Ble(Context c) { ctx = c; prefs = c.getSharedPreferences("dash", Context.MODE_PRIVATE); }

    public void setListener(Listener l) { listener = l; }
    public boolean isReady() { return ready; }
    public String savedAddress() { return prefs.getString("addr", null); }
    public String savedName() { return prefs.getString("name", "adapter"); }

    public void save(String addr, String name) {
        prefs.edit().putString("addr", addr).putString("name", name == null ? "adapter" : name).apply();
    }

    public boolean hasPerms() {
        if (Build.VERSION.SDK_INT >= 31)
            return granted(Manifest.permission.BLUETOOTH_SCAN) && granted(Manifest.permission.BLUETOOTH_CONNECT);
        return granted(Manifest.permission.ACCESS_FINE_LOCATION);
    }
    private boolean granted(String p) { return ctx.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private BluetoothAdapter adapter() {
        BluetoothManager m = (BluetoothManager) ctx.getSystemService(Context.BLUETOOTH_SERVICE);
        return m == null ? null : m.getAdapter();
    }

    private void state(String st, String msg) {
        lastState = st; lastMsg = msg;
        if (listener != null) listener.onState(st, msg);
    }

    /** Car on (want a link) or car off (drop the link so the adapter can sleep). */
    public void setWanted(boolean w, String why) {
        if (w) { wanted = true; start(); }
        else { wanted = false; teardown(); state("park", why); }
    }

    private void start() {
        if (!wanted) return;
        if (ready) { state("ready", "Adapter connected: " + savedName()); return; }
        if (gatt != null || findCb != null) { state(lastState, lastMsg); return; }
        if (!hasPerms()) { state("err", "Bluetooth permission is off. Open Tablet settings > Apps > Accord Dash > Permissions."); return; }
        BluetoothAdapter a = adapter();
        if (a == null || !a.isEnabled()) { state("err", "Bluetooth is off. Turn it on."); retry(); return; }
        String addr = savedAddress();
        if (addr == null) { state("pick", "No adapter chosen yet. Tap Connect to pick the Vgate."); return; }
        BluetoothLeScanner sc = a.getBluetoothLeScanner();
        if (sc == null) { retry(); return; }
        state("search", "Looking for " + savedName() + "… (car on?)");
        findCb = new ScanCallback() {
            @Override public void onScanResult(int type, ScanResult r) {
                h.post(() -> { if (findCb == null) return; stopFind(); connect(r.getDevice()); });
            }
            @Override public void onScanFailed(int code) { h.post(() -> { stopFind(); retry(); }); }
        };
        ScanFilter f = new ScanFilter.Builder().setDeviceAddress(addr).build();
        ScanSettings s = new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build();
        try { sc.startScan(Collections.singletonList(f), s, findCb); } catch (Exception e) { findCb = null; retry(); return; }
        final ScanCallback mine = findCb;
        // Not found in this window: rest, then look again (Android limits how often apps may start scans)
        h.postDelayed(() -> { if (findCb == mine) { stopFind(); retry(); } }, SCAN_WINDOW_MS);
    }

    private void retry() { h.postDelayed(this::start, RETRY_MS); }

    private void stopFind() {
        if (findCb == null) return;
        BluetoothAdapter a = adapter();
        try { if (a != null && a.getBluetoothLeScanner() != null) a.getBluetoothLeScanner().stopScan(findCb); } catch (Exception ignored) { }
        findCb = null;
    }

    private void connect(BluetoothDevice d) {
        state("connecting", "Connecting to " + savedName() + "…");
        gatt = d.connectGatt(ctx, false, cb, BluetoothDevice.TRANSPORT_LE);
    }

    private void teardown() {
        h.removeCallbacksAndMessages(null);
        stopFind();
        if (gatt != null) { try { gatt.disconnect(); gatt.close(); } catch (Exception ignored) { } gatt = null; }
        ready = false; rx = tx = null; queue.clear(); writing = false;
    }

    private final BluetoothGattCallback cb = new BluetoothGattCallback() {
        @Override public void onConnectionStateChange(BluetoothGatt g, int status, int newState) {
            h.post(() -> {
                if (g != gatt) { g.close(); return; }
                if (newState == BluetoothProfile.STATE_CONNECTED && status == BluetoothGatt.GATT_SUCCESS) {
                    g.discoverServices();
                } else {
                    teardown();
                    if (wanted) { state("lost", "Adapter disconnected. Reconnecting…"); h.postDelayed(Ble.this::start, 3000); }
                }
            });
        }

        @Override public void onServicesDiscovered(BluetoothGatt g, int status) {
            h.post(() -> { if (g == gatt) pickChannel(g); });
        }

        @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int status) {
            h.post(() -> { if (g == gatt) becomeReady(); });
        }

        @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int status) {
            h.post(() -> { writing = false; pump(); });
        }

        // Android 13+ calls this one
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] value) {
            deliver(value);
        }

        // Android 12 and older call this one
        @SuppressWarnings("deprecation")
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) {
            if (Build.VERSION.SDK_INT < 33) deliver(c.getValue());
        }
    };

    private void deliver(byte[] v) {
        if (v == null) return;
        final String t = new String(v, StandardCharsets.ISO_8859_1);
        h.post(() -> { if (listener != null) listener.onData(t); });
    }

    /** Find the service that has one notify/indicate characteristic and one writable one. */
    private void pickChannel(BluetoothGatt g) {
        List<BluetoothGattService> svcs = new ArrayList<>(g.getServices());
        svcs.sort((a, b) -> rank(a) - rank(b));
        for (BluetoothGattService s : svcs) {
            BluetoothGattCharacteristic n = null, w = null;
            for (BluetoothGattCharacteristic c : s.getCharacteristics()) {
                int p = c.getProperties();
                if (n == null && (p & (BluetoothGattCharacteristic.PROPERTY_NOTIFY | BluetoothGattCharacteristic.PROPERTY_INDICATE)) != 0) n = c;
                if (w == null && (p & (BluetoothGattCharacteristic.PROPERTY_WRITE | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE)) != 0) w = c;
            }
            if (n != null && w != null) { rx = n; tx = w; break; }
        }
        if (rx == null) {
            teardown(); wanted = false;
            state("err", "Connected, but no serial channel on this adapter. Tell Claude the adapter name: " + savedName());
            return;
        }
        g.setCharacteristicNotification(rx, true);
        BluetoothGattDescriptor d = rx.getDescriptor(CCCD);
        if (d == null) { becomeReady(); return; }
        byte[] val = (rx.getProperties() & BluetoothGattCharacteristic.PROPERTY_NOTIFY) != 0
                ? BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE : BluetoothGattDescriptor.ENABLE_INDICATION_VALUE;
        boolean ok;
        if (Build.VERSION.SDK_INT >= 33) ok = g.writeDescriptor(d, val) == BluetoothGatt.GATT_SUCCESS;
        else { d.setValue(val); ok = g.writeDescriptor(d); }
        if (!ok) becomeReady(); // some clones answer anyway; the web app's init will tell
    }

    private int rank(BluetoothGattService s) {
        String u = s.getUuid().toString().toLowerCase();
        for (int i = 0; i < PREFERRED.length; i++) if (u.startsWith(PREFERRED[i])) return i;
        return PREFERRED.length;
    }

    private void becomeReady() {
        if (ready) return;
        ready = true;
        state("ready", "Adapter connected: " + savedName());
    }

    /** Called from the web app (any thread). Returns false if there is no link right now. */
    public boolean write(String text) {
        if (!ready) return false;
        final byte[] all = text.getBytes(StandardCharsets.ISO_8859_1);
        h.post(() -> {
            for (int i = 0; i < all.length; i += 20) {
                byte[] c = new byte[Math.min(20, all.length - i)];
                System.arraycopy(all, i, c, 0, c.length);
                queue.add(c);
            }
            pump();
        });
        return true;
    }

    @SuppressWarnings("deprecation")
    private void pump() {
        if (writing || queue.isEmpty() || gatt == null || tx == null) return;
        byte[] c = queue.poll();
        int type = (tx.getProperties() & BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE) != 0
                ? BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE : BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT;
        boolean ok;
        if (Build.VERSION.SDK_INT >= 33) ok = gatt.writeCharacteristic(tx, c, type) == BluetoothGatt.GATT_SUCCESS;
        else { tx.setWriteType(type); tx.setValue(c); ok = gatt.writeCharacteristic(tx); }
        if (ok) {
            writing = true;
            // safety net if the stack never confirms the write
            h.postDelayed(() -> { if (writing) { writing = false; pump(); } }, 500);
        } else {
            queue.addFirst(c);
            h.postDelayed(this::pump, 30);
        }
    }

    /** Scan everything nearby for 8 s, for the "pick your adapter" list. */
    public void scanAll(PickResult done) {
        BluetoothAdapter a = adapter();
        if (!hasPerms() || a == null || !a.isEnabled() || a.getBluetoothLeScanner() == null) { done.done(null); return; }
        boolean was = wanted;
        teardown();
        wanted = was;
        final Map<String, String[]> found = new LinkedHashMap<>();
        final BluetoothLeScanner sc = a.getBluetoothLeScanner();
        final ScanCallback all = new ScanCallback() {
            @Override public void onScanResult(int type, ScanResult r) {
                String name = r.getScanRecord() != null ? r.getScanRecord().getDeviceName() : null;
                if (name == null) name = r.getDevice().getName();
                final String nm = name, ad = r.getDevice().getAddress(), rs = String.valueOf(r.getRssi());
                pickH.post(() -> found.put(ad, new String[]{ad, nm, rs}));
            }
        };
        sc.startScan(null, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), all);
        state("search", "Scanning for adapters (8 s)…");
        pickH.postDelayed(() -> {
            try { sc.stopScan(all); } catch (Exception ignored) { }
            List<String[]> list = new ArrayList<>(found.values());
            list.sort((x, y) -> score(y) - score(x));
            done.done(list);
        }, 8000);
    }

    /** Likely OBD adapters first, then strongest signal. */
    private static int score(String[] d) {
        String n = d[1] == null ? "" : d[1].toUpperCase();
        int s = Integer.parseInt(d[2]);
        if (n.contains("VGATE") || n.contains("ICAR") || n.contains("OBD") || n.contains("ELM") || n.contains("V-LINK")) s += 1000;
        if (d[1] == null) s -= 1000;
        return s;
    }
}
