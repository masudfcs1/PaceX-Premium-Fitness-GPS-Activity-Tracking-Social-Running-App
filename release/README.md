# PaceX — Mobile Release Builds

This folder stores installable mobile binaries for **PaceX** (`com.pacex.app`).

## Android (`.apk`)
- **File**: `PaceX-v1.0.0.apk` (`36 MB`, `arm64-v8a`, Hermes + R8 release build, signed & verified)
- **Package**: `com.pacex.app` · **Version**: `1.0.0` (`versionCode: 1`) · **Android**: 7.0+ (`minSdk 24`, `targetSdk 36`)
- **SHA-256**: `4bb47b061adb6f1a1082b63cc17e6241086a55be7dae1e554fef61eedc5e7968`
- **Install on Android phone**:
  1. Transfer `PaceX-v1.0.0.apk` to your Android device (USB, AirDrop/Drive, etc.).
  2. Tap the file and allow **"Install unknown apps"** when prompted.
  3. Open **PaceX** and allow Location permission when prompted for live GPS tracking.

## iOS (`.ipa`)
This Mac currently has **Apple Command Line Tools** only (full **Xcode.app** is not installed), so a signed `.ipa` cannot be compiled locally without Xcode + an Apple Developer account.

To build a real, installable **iOS `.ipa`** in the cloud using the pre-configured [`eas.json`](../eas.json):

```bash
# 1. Log in to Expo EAS (free account works; Apple Developer account required for device .ipa)
npx eas-cli@latest login

# 2. Build an internal installable iOS .ipa (download link provided when complete)
npx eas-cli@latest build --platform ios --profile preview

# 3. Or build an iOS Simulator .app (does not require a paid Apple Developer account)
npx eas-cli@latest build --platform ios --profile ios-simulator
```

Once downloaded, save the `.ipa` file here as `PaceX-v1.0.0.ipa`.

## Rebuilding Locally
```bash
# Android Release APK (requires Android SDK + JDK 17)
npx expo prebuild --platform android --clean --no-install
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
cp app/build/outputs/apk/release/app-release.apk ../release/PaceX-v1.0.0.apk

# Production Google Play AAB (via EAS)
npx eas-cli@latest build --platform android --profile production
```
