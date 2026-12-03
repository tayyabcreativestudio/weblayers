package com.apex.personalos;

import android.Manifest;
import android.app.Activity;
import android.app.ActivityManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import androidx.activity.result.ActivityResult;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashSet;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * APEX Personal OS v3.2 — Full Native Moto G84 Plugin
 * 1. Real Hardware Step Counter (Sensor.TYPE_STEP_COUNTER)
 * 2. Guaranteed Instant Native Android Notification (NotificationManager)
 * 3. Real On-Device MediaPipe Offline LLM (.task / .bin via reflection)
 * 4. Crash-Proof Offline SpeechRecognizer (ZERO TTS)
 */
@CapacitorPlugin(
    name = "ApexNative",
    permissions = {
        @Permission(strings = { Manifest.permission.RECORD_AUDIO }, alias = "microphone"),
        @Permission(strings = { Manifest.permission.ACTIVITY_RECOGNITION }, alias = "activity"),
        @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
    }
)
public class ApexNativePlugin extends Plugin implements SensorEventListener {
    private SpeechRecognizer recognizer;
    private Object llmInferenceObj = null;
    private String loadedModelName = null;
    private final ExecutorService bgExecutor = Executors.newSingleThreadExecutor();

    private SensorManager sensorManager;
    private Sensor stepSensor;
    private Sensor stepDetectorSensor;
    private static final String STEP_PREFS = "apex_step_prefs";

    @Override
    public void load() {
        try {
            sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
            if (sensorManager != null) {
                stepSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
                stepDetectorSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_DETECTOR);
                registerStepSensorIfPermitted();
            }
            // Auto-reload previously saved MediaPipe .task model if present
            File saved = new File(new File(getContext().getFilesDir(), "apex_models"), "active_llm.task");
            if (saved.exists() && saved.length() > 1024 * 1024) {
                bgExecutor.execute(() -> {
                    try { loadMediaPipeFile(saved, "Saved .task model"); } catch (Throwable ignored) {}
                });
            }
        } catch (Throwable ignored) {}
    }

    private void registerStepSensorIfPermitted() {
        if (sensorManager == null || stepSensor == null) return;
        boolean ok = Build.VERSION.SDK_INT < Build.VERSION_CODES.Q ||
            ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED;
        if (ok) {
            try {
                sensorManager.unregisterListener(this);
                if (stepSensor != null) sensorManager.registerListener(this, stepSensor, SensorManager.SENSOR_DELAY_UI);
                if (stepDetectorSensor != null) sensorManager.registerListener(this, stepDetectorSensor, SensorManager.SENSOR_DELAY_UI);
            } catch (Throwable ignored) {}
        }
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event == null || event.sensor == null) return;
        int type = event.sensor.getType();
        if (type == Sensor.TYPE_STEP_COUNTER) {
            float totalSinceBoot = event.values[0];
            String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            SharedPreferences sp = getContext().getSharedPreferences(STEP_PREFS, Context.MODE_PRIVATE);
            String savedDate = sp.getString("lastDate", "");
            float lastBoot = sp.getFloat("lastBootSteps", -1f);

            int added = 0;
            if (!today.equals(savedDate) || lastBoot < 0f || totalSinceBoot < lastBoot) {
                // First reading of today or after phone reboot — store baseline
                sp.edit().putString("lastDate", today).putFloat("lastBootSteps", totalSinceBoot).apply();
            } else {
                added = Math.max(0, (int) (totalSinceBoot - lastBoot));
                if (added > 0) {
                    sp.edit().putFloat("lastBootSteps", totalSinceBoot).apply();
                    JSObject ev = new JSObject();
                    ev.put("added", added);
                    ev.put("source", "hardware_counter");
                    notifyListeners("stepDelta", ev);
                }
            }
        } else if (type == Sensor.TYPE_STEP_DETECTOR && stepSensor == null) {
            // Fallback only if TYPE_STEP_COUNTER is absent
            JSObject ev = new JSObject();
            ev.put("added", 1);
            ev.put("source", "step_detector");
            notifyListeners("stepDelta", ev);
        }
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    @Override
    protected void handleOnPause() {
        stopRecognizerInternal();
    }

    @Override
    protected void handleOnDestroy() {
        stopRecognizerInternal();
        try { if (sensorManager != null) sensorManager.unregisterListener(this); } catch (Throwable ignored) {}
        closeLlmSafe();
    }

    private void closeLlmSafe() {
        try {
            if (llmInferenceObj != null) {
                llmInferenceObj.getClass().getMethod("close").invoke(llmInferenceObj);
                llmInferenceObj = null;
            }
        } catch (Throwable ignored) { llmInferenceObj = null; }
    }

    @PluginMethod
    public void requestStepPermission(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q ||
                ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED) {
                registerStepSensorIfPermitted();
                JSObject ret = new JSObject();
                ret.put("granted", true);
                ret.put("hasSensor", stepSensor != null);
                call.resolve(ret);
                return;
            }
            requestPermissionForAlias("activity", call, "stepPermCallback");
        } catch (Throwable t) {
            call.reject("Step permission error: " + t.getMessage());
        }
    }

    @PermissionCallback
    private void stepPermCallback(PluginCall call) {
        boolean ok = Build.VERSION.SDK_INT < Build.VERSION_CODES.Q ||
            ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED;
        if (ok) registerStepSensorIfPermitted();
        JSObject ret = new JSObject();
        ret.put("granted", ok);
        ret.put("hasSensor", stepSensor != null);
        call.resolve(ret);
    }

    @PluginMethod
    public void showInstantNotification(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                requestPermissionForAlias("notifications", call, "notifPermCallback");
                return;
            }
            fireNativeNotification(call);
        } catch (Throwable t) {
            call.reject("Notification error: " + t.getMessage());
        }
    }

    @PermissionCallback
    private void notifPermCallback(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(getContext(), Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
            fireNativeNotification(call);
        } else {
            call.reject("Notification permission denied. Enable in Android Settings > Apps > APEX.");
        }
    }

    private void fireNativeNotification(PluginCall call) {
        try {
            String title = call.getString("title", "APEX Personal OS");
            String body = call.getString("body", "Notifications are working on your Moto G84!");
            String channelId = "apex_instant_alerts";
            NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) { call.reject("NotificationManager unavailable"); return; }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationChannel ch = new NotificationChannel(channelId, "APEX Alerts", NotificationManager.IMPORTANCE_HIGH);
                ch.enableVibration(true);
                nm.createNotificationChannel(ch);
            }
            NotificationCompat.Builder b = new NotificationCompat.Builder(getContext(), channelId)
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle(title)
                .setContentText(body)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true);
            nm.notify((int) (System.currentTimeMillis() % 100000), b.build());
            JSObject ret = new JSObject();
            ret.put("sent", true);
            call.resolve(ret);
        } catch (Throwable t) {
            call.reject("Notify failed: " + t.getMessage());
        }
    }

    @PluginMethod
    public void getDeviceInfo(PluginCall call) {
        try {
            JSObject ret = new JSObject();
            ret.put("model", Build.MODEL);
            ret.put("manufacturer", Build.MANUFACTURER);
            ret.put("androidVersion", Build.VERSION.RELEASE);
            ret.put("hasStepSensor", stepSensor != null);
            ret.put("llmLoaded", llmInferenceObj != null);
            ret.put("loadedModelName", loadedModelName != null ? loadedModelName : "none");
            ActivityManager am = (ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
            if (am != null) {
                ActivityManager.MemoryInfo mi = new ActivityManager.MemoryInfo();
                am.getMemoryInfo(mi);
                ret.put("totalRamMB", mi.totalMem / (1024 * 1024));
            }
            call.resolve(ret);
        } catch (Throwable t) {
            call.reject("Device info error: " + t.getMessage());
        }
    }

    @PluginMethod
    public void requestMicPermission(PluginCall call) {
        try {
            if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                JSObject ret = new JSObject(); ret.put("granted", true); call.resolve(ret); return;
            }
            requestPermissionForAlias("microphone", call, "setupMicPermCallback");
        } catch (Throwable t) { call.reject("Mic error: " + t.getMessage()); }
    }

    @PermissionCallback
    private void setupMicPermCallback(PluginCall call) {
        boolean ok = ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
        JSObject ret = new JSObject(); ret.put("granted", ok); call.resolve(ret);
    }

    // ---- CRASH-PROOF OFFLINE VOICE (ZERO TTS) ----
    @PluginMethod
    public void startListening(PluginCall call) {
        try {
            if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                requestPermissionForAlias("microphone", call, "micPermissionCallback");
                return;
            }
            launchSpeechSafe(call);
        } catch (Throwable t) { call.reject("Voice start error: " + t.getMessage()); }
    }

    @PermissionCallback
    private void micPermissionCallback(PluginCall call) {
        try {
            if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                launchSpeechSafe(call);
            } else {
                call.reject("Microphone permission denied.");
            }
        } catch (Throwable t) { call.reject("Voice callback error: " + t.getMessage()); }
    }

    private void launchSpeechSafe(PluginCall call) {
        final String lang = call.getString("lang", "en-IN");
        if (getActivity() == null) { call.reject("Activity unavailable."); return; }
        getActivity().runOnUiThread(() -> {
            try {
                stopRecognizerInternal();
                if (!SpeechRecognizer.isRecognitionAvailable(getContext())) {
                    call.reject("Android Speech Service not available.");
                    return;
                }
                recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
                recognizer.setRecognitionListener(new RecognitionListener() {
                    @Override public void onReadyForSpeech(Bundle params) { JSObject ev = new JSObject(); ev.put("state", "recording"); notifyListeners("voiceState", ev); }
                    @Override public void onBeginningOfSpeech() {}
                    @Override public void onRmsChanged(float rmsdB) { JSObject ev = new JSObject(); ev.put("level", Math.max(0, Math.min(100, (int) ((rmsdB + 2f) * 10f)))); notifyListeners("vadLevel", ev); }
                    @Override public void onBufferReceived(byte[] buffer) {}
                    @Override public void onEndOfSpeech() { JSObject ev = new JSObject(); ev.put("state", "processing"); notifyListeners("voiceState", ev); }
                    @Override public void onError(int error) { JSObject ev = new JSObject(); ev.put("error", error); ev.put("message", "Speech paused (code " + error + "). Tap again or type below."); notifyListeners("voiceError", ev); }
                    @Override public void onResults(Bundle results) {
                        ArrayList<String> m = results != null ? results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                        if (m != null && !m.isEmpty()) { JSObject ev = new JSObject(); ev.put("transcript", m.get(0)); notifyListeners("voiceResult", ev); }
                    }
                    @Override public void onPartialResults(Bundle partialResults) {
                        ArrayList<String> m = partialResults != null ? partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION) : null;
                        if (m != null && !m.isEmpty()) { JSObject ev = new JSObject(); ev.put("transcript", m.get(0)); ev.put("partial", true); notifyListeners("voiceResult", ev); }
                    }
                    @Override public void onEvent(int eventType, Bundle params) {}
                });
                Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
                intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
                intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
                recognizer.startListening(intent);
                JSObject res = new JSObject(); res.put("started", true); call.resolve(res);
            } catch (Throwable ex) {
                stopRecognizerInternal();
                call.reject("Speech could not start safely: " + ex.getMessage());
            }
        });
    }

    @PluginMethod
    public void stopListening(PluginCall call) {
        stopRecognizerInternal();
        JSObject res = new JSObject(); res.put("stopped", true); call.resolve(res);
    }

    private void stopRecognizerInternal() {
        try {
            if (getActivity() != null) {
                getActivity().runOnUiThread(() -> {
                    if (recognizer != null) {
                        try { recognizer.stopListening(); } catch (Throwable ignored) {}
                        try { recognizer.destroy(); } catch (Throwable ignored) {}
                        recognizer = null;
                    }
                });
            }
        } catch (Throwable ignored) {}
    }

    // ---- REAL ON-DEVICE MEDIAPIPE OFFLINE LLM (.task / .bin ONLY) ----
    private void loadMediaPipeFile(File dest, String displayName) throws Exception {
        closeLlmSafe();
        Class<?> llmCls = Class.forName("com.google.mediapipe.tasks.genai.llminference.LlmInference");
        Class<?> optCls = Class.forName("com.google.mediapipe.tasks.genai.llminference.LlmInference$LlmInferenceOptions");
        Object builder = optCls.getMethod("builder").invoke(null);
        builder = builder.getClass().getMethod("setModelPath", String.class).invoke(builder, dest.getAbsolutePath());
        builder = builder.getClass().getMethod("setMaxTokens", int.class).invoke(builder, 512);
        Object options = builder.getClass().getMethod("build").invoke(builder);
        llmInferenceObj = llmCls.getMethod("createFromOptions", Context.class, optCls).invoke(null, getContext(), options);
        loadedModelName = displayName;
    }

    @PluginMethod
    public void pickAndLoadLlmModel(PluginCall call) {
        try {
            Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("*/*");
            startActivityForResult(call, intent, "handleModelFilePicked");
        } catch (Throwable t) { call.reject("File picker error: " + t.getMessage()); }
    }

    @ActivityCallback
    private void handleModelFilePicked(PluginCall call, ActivityResult result) {
        if (result == null || result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Model selection cancelled."); return;
        }
        Uri uri = result.getData().getData();
        if (uri == null) { call.reject("Invalid file."); return; }

        bgExecutor.execute(() -> {
            try {
                String fileName = queryFileName(uri);
                if (!fileName.endsWith(".task") && !fileName.endsWith(".bin")) {
                    call.reject("Unsupported format (" + fileName + "). MediaPipe requires a .task model (e.g. gemma3-1b-it-int4.task), NOT .gguf!");
                    return;
                }
                File modelsDir = new File(getContext().getFilesDir(), "apex_models");
                if (!modelsDir.exists()) modelsDir.mkdirs();
                File dest = new File(modelsDir, "active_llm.task");

                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                long totalBytes = 0;
                try (InputStream in = getContext().getContentResolver().openInputStream(uri);
                     FileOutputStream out = new FileOutputStream(dest)) {
                    byte[] buf = new byte[65536];
                    int read;
                    while ((read = in.read(buf)) > 0) {
                        out.write(buf, 0, read);
                        digest.update(buf, 0, read);
                        totalBytes += read;
                    }
                }
                StringBuilder hex = new StringBuilder();
                for (byte b : digest.digest()) hex.append(String.format("%02x", b));

                loadMediaPipeFile(dest, fileName);

                JSObject ret = new JSObject();
                ret.put("loaded", true);
                ret.put("fileName", fileName);
                ret.put("sizeMB", Math.round((totalBytes / (1024.0 * 1024.0)) * 10.0) / 10.0);
                ret.put("sha256", hex.toString());
                call.resolve(ret);
            } catch (Throwable t) {
                Throwable cause = t.getCause() != null ? t.getCause() : t;
                call.reject("Model load failed: " + cause.getMessage());
            }
        });
    }

    @PluginMethod
    public void generateLlmReply(PluginCall call) {
        final String prompt = call.getString("prompt", "");
        if (llmInferenceObj == null) {
            call.reject("No offline .task LLM loaded yet."); return;
        }
        bgExecutor.execute(() -> {
            try {
                String response = (String) llmInferenceObj.getClass()
                    .getMethod("generateResponse", String.class)
                    .invoke(llmInferenceObj, prompt);
                JSObject ret = new JSObject();
                ret.put("text", response != null ? response.trim() : "");
                ret.put("model", loadedModelName != null ? loadedModelName : "MediaPipe Local LLM");
                call.resolve(ret);
            } catch (Throwable t) {
                Throwable cause = t.getCause() != null ? t.getCause() : t;
                call.reject("Inference error: " + cause.getMessage());
            }
        });
    }

    private String queryFileName(Uri uri) {
        String name = "model.task";
        try (Cursor c = getContext().getContentResolver().query(uri, null, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                int idx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) name = c.getString(idx);
            }
        } catch (Throwable ignored) {}
        return name;
    }

    // ==================== 5. NATIVE APP BLOCKER (STUDY & WORKOUT) ====================
    @PluginMethod
    public void getBlockerStatus(PluginCall call) {
        try {
            SharedPreferences prefs = getContext().getSharedPreferences(ApexAppBlockerService.PREFS_NAME, Context.MODE_PRIVATE);
            boolean active = prefs.getBoolean(ApexAppBlockerService.KEY_ACTIVE, false);
            long endTimeMs = prefs.getLong(ApexAppBlockerService.KEY_END_TIME, 0L);
            if (active && endTimeMs > 0L && System.currentTimeMillis() > endTimeMs) {
                active = false;
                prefs.edit().putBoolean(ApexAppBlockerService.KEY_ACTIVE, false).apply();
            }
            String reason = prefs.getString(ApexAppBlockerService.KEY_REASON, "");
            Set<String> pkgs = prefs.getStringSet(ApexAppBlockerService.KEY_PACKAGES, new HashSet<String>());
            JSArray arr = new JSArray();
            if (pkgs != null) {
                for (String pkg : pkgs) arr.put(pkg);
            }
            JSObject ret = new JSObject();
            ret.put("enabled", ApexAppBlockerService.isServiceEnabled(getContext()));
            ret.put("active", active);
            ret.put("reason", reason);
            ret.put("endTimeMs", endTimeMs);
            ret.put("blockedPackages", arr);
            call.resolve(ret);
        } catch (Throwable t) {
            call.reject("Blocker status error: " + t.getMessage());
        }
    }

    @PluginMethod
    public void openAccessibilitySettings(PluginCall call) {
        try {
            Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            JSObject ret = new JSObject();
            ret.put("opened", true);
            call.resolve(ret);
        } catch (Throwable t) {
            call.reject("Could not open Accessibility Settings: " + t.getMessage());
        }
    }

    @PluginMethod
    public void setAppBlocking(PluginCall call) {
        try {
            boolean active = Boolean.TRUE.equals(call.getBoolean("active", false));
            String reason = call.getString("reason", "Study / Workout Block");
            int durationMinutes = call.getInt("durationMinutes", 60);
            long endTimeMs = (active && durationMinutes > 0)
                ? (System.currentTimeMillis() + (durationMinutes * 60L * 1000L))
                : 0L;

            SharedPreferences prefs = getContext().getSharedPreferences(ApexAppBlockerService.PREFS_NAME, Context.MODE_PRIVATE);
            SharedPreferences.Editor ed = prefs.edit();
            ed.putBoolean(ApexAppBlockerService.KEY_ACTIVE, active);
            ed.putString(ApexAppBlockerService.KEY_REASON, reason != null ? reason : "");
            ed.putLong(ApexAppBlockerService.KEY_END_TIME, endTimeMs);

            JSArray pkgArr = call.getArray("blockedPackages");
            if (pkgArr != null) {
                Set<String> pkgSet = new HashSet<>();
                for (int i = 0; i < pkgArr.length(); i++) {
                    String s = pkgArr.optString(i, "").trim();
                    if (!s.isEmpty() && !s.equals("com.apex.personalos")) {
                        pkgSet.add(s);
                    }
                }
                ed.putStringSet(ApexAppBlockerService.KEY_PACKAGES, pkgSet);
            }
            ed.apply();

            JSObject ret = new JSObject();
            ret.put("enabled", ApexAppBlockerService.isServiceEnabled(getContext()));
            ret.put("active", active);
            ret.put("reason", reason);
            ret.put("endTimeMs", endTimeMs);
            call.resolve(ret);
        } catch (Throwable t) {
            call.reject("App blocker update failed: " + t.getMessage());
        }
    }
}
