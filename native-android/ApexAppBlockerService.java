package com.apex.personalos;

import android.accessibilityservice.AccessibilityService;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.text.TextUtils;
import android.view.accessibility.AccessibilityEvent;
import android.widget.Toast;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class ApexAppBlockerService extends AccessibilityService {
    public static final String PREFS_NAME = "apex_blocker_prefs";
    public static final String KEY_ACTIVE = "active";
    public static final String KEY_REASON = "reason";
    public static final String KEY_END_TIME = "endTimeMs";
    public static final String KEY_PACKAGES = "blockedPackages";

    private static final Set<String> SAFE_ALLOWLIST = new HashSet<>(Arrays.asList(
        "com.apex.personalos",
        "com.android.systemui",
        "com.android.settings",
        "com.android.dialer",
        "com.google.android.dialer",
        "com.android.incallui",
        "com.android.phone",
        "com.motorola.launcher3",
        "com.android.launcher3",
        "com.google.android.inputmethod.latin"
    ));

    private long lastBlockMs = 0L;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event == null || event.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            return;
        }
        CharSequence pkgCs = event.getPackageName();
        if (pkgCs == null) return;
        String pkg = pkgCs.toString();
        if (pkg.isEmpty() || SAFE_ALLOWLIST.contains(pkg)) return;

        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        boolean active = prefs.getBoolean(KEY_ACTIVE, false);
        if (!active) return;

        long endTimeMs = prefs.getLong(KEY_END_TIME, 0L);
        long now = System.currentTimeMillis();
        if (endTimeMs > 0L && now > endTimeMs) {
            prefs.edit().putBoolean(KEY_ACTIVE, false).apply();
            return;
        }

        Set<String> blocked = prefs.getStringSet(KEY_PACKAGES, null);
        if (blocked == null || !blocked.contains(pkg)) return;

        if (now - lastBlockMs < 1200L) return;
        lastBlockMs = now;

        final String reason = prefs.getString(KEY_REASON, "Study / Workout Block");

        try {
            performGlobalAction(GLOBAL_ACTION_HOME);
        } catch (Throwable ignored) {}

        try {
            Intent launch = getPackageManager().getLaunchIntentForPackage("com.apex.personalos");
            if (launch != null) {
                launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                startActivity(launch);
            }
        } catch (Throwable ignored) {}

        mainHandler.post(() -> {
            try {
                Toast.makeText(getApplicationContext(), "Locked in: " + reason + " active", Toast.LENGTH_SHORT).show();
            } catch (Throwable ignored) {}
        });
    }

    @Override
    public void onInterrupt() {
        // Required override; no-op.
    }

    public static boolean isServiceEnabled(Context context) {
        try {
            String expected = new ComponentName(context, ApexAppBlockerService.class).flattenToString();
            String shortExpected = context.getPackageName() + "/.ApexAppBlockerService";
            String enabled = Settings.Secure.getString(
                context.getContentResolver(),
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
            );
            if (TextUtils.isEmpty(enabled)) return false;
            TextUtils.SimpleStringSplitter splitter = new TextUtils.SimpleStringSplitter(':');
            splitter.setString(enabled);
            while (splitter.hasNext()) {
                String comp = splitter.next();
                if (comp.equalsIgnoreCase(expected) || comp.equalsIgnoreCase(shortExpected)) {
                    return true;
                }
            }
        } catch (Throwable ignored) {}
        return false;
    }
}
