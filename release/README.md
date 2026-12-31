# PaceX — Mobile Release Builds

This folder stores installable mobile binaries for **PaceX** (`com.pacex.app`).

## Cloud Builds via Expo EAS (Recommended — Android `.apk` & iOS `.ipa`)
Because EAS compiles in the cloud, no local Xcode, Android NDK, or extra local disk space is required. Your EAS account (`devunive`) is already authenticated and [`eas.json`](../eas.json) is pre-configured for v1.1.0:

```bash
# 1. Link this project to EAS once (if not linked yet)
npx eas-cli@latest init

# 2. Build an installable Android APK (direct download link provided when done)
npx eas-cli@latest build --platform android --profile preview

# 3. Build an installable iOS .ipa for physical iPhone (requires Apple Developer account)
npx eas-cli@latest build --platform ios --profile preview

# 4. Or build an iOS Simulator .app (no paid Apple Developer account required)
npx eas-cli@latest build --platform ios --profile ios-simulator
```

## Existing Local Android Build (`.apk`)
- **File**: `PaceX-v1.0.0.apk` (`36 MB`, `arm64-v8a`, Hermes + R8 release build, signed & verified)
- **Package**: `com.pacex.app` · **Version**: `1.0.0` (`versionCode: 1`) · **Android**: 7.0+ (`minSdk 24`, `targetSdk 36`)
- **SHA-256**: `4bb47b061adb6f1a1082b63cc17e6241086a55be7dae1e554fef61eedc5e7968`
- **Install on Android phone**:
  1. Transfer the `.apk` file to your Android device (USB, Drive, etc.).
  2. Tap the file and allow **"Install unknown apps"** when prompted.
  3. Open **PaceX** and allow Location permission when prompted for live GPS tracking.

## Rebuilding Locally
```bash
# Android Release APK (requires Android SDK + JDK 17)
npx expo prebuild --platform android --clean --no-install
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
cp app/build/outputs/apk/release/app-release.apk ../release/PaceX-v1.0.0.apk

# Production Google Play AAB (via EAS)
npx eas-cli@latest build --platform android --profile production
```
