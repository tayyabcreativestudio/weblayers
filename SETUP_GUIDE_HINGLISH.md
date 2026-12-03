# APEX Personal OS — Moto G84 Setup Guide (Zero-PC Android APK + Offline AI/Voice)

## Option 1: Direct Android `.apk` Banao (Bina PC / Bina Android Studio — 3 Minutes)
1. **GitHub par Free Private Repo banao:** Phone ke browser me [github.com/new](https://github.com/new) kholo, repo ka naam `apex-personal-os` rakho, **Private** select karo, aur **Create repository** dabao.
2. **Ye folder upload karo:** `apex-personal-os-android.zip` unzip karo aur uske andar ke saare files (`www/`, `package.json`, `capacitor.config.json`, `native-android/`, `.github/`) upload / push kar do.
3. **APK Auto-Build chalao:** Repo ke **Actions** tab me jao → **Build APEX Personal OS Android APK** → **Run workflow**.
4. **APK Download & Install:** 2–3 minute me build green ho jayega. Niche **Artifacts → APEX-Personal-OS-APK** par tap karke `app-debug.apk` download karo aur Moto G84 par tap karke **Install** kar lo (Android puche toh *Install unknown apps* allow kar dena).

## Option 2: Turant Offline PWA Install (10 Seconds)
1. `www/` folder ko [Netlify Drop](https://app.netlify.com/drop) par drag-and-drop karo.
2. Link apne Moto G84 Chrome me ek baar open karo → **⋮ → Install app**.
3. Saare 35 verified workout videos, Mission Control, JEE/DU SOL Study, Running Tracker, Earning, Recovery aur Offline Command Parser 100% offline chalenge.

## Local AI & Offline Voice (Moto G84 5G — Snapdragon 695 · 12 GB RAM)
Core app bina kisi extra AI/ASR model ke 100% offline chalta hai. Jab tum Moto G84 par on-device neural ASR aur local LLM add karna chaho:
- **Offline ASR (Choose ONE after testing on Moto G84 — ZERO TTS):**
  - `whisper.cpp` (Tiny ~75 MB or Base ~142 MB multilingual GGML, Apache/MIT): `https://github.com/ggml-org/whisper.cpp`
  - `sherpa-onnx` (Hindi/English offline Android prebuilt APK/AAR, Apache 2.0): `https://k2-fsa.github.io/sherpa/onnx/`
- **Local LLM Advisor (Choose ONE 1B–2B quantized model, text-only):**
  - Gemma 2B-class (`LiteRT-LM`: `https://developers.google.com/edge/litert-lm`) OR Qwen 1.5B / Llama 3.2 1B quantized (`llama.cpp`: `https://github.com/ggml-org/llama.cpp`).
- **Safety:** Kabhi do ASR ya do LLM models ek saath load mat karna (Moto G84 par RAM/thermal safe rakhne ke liye). Har model download se pehle SHA-256 checksum verify hota hai.
