# PaceX — Mobile Release Builds

This folder stores installable mobile binaries for **PaceX** (`com.pacex.app`).

## Cloud Builds via Expo EAS (v1.1.0 — Active on `@devunive/pacex`)
Your project is linked to Expo EAS (`02c6e30a-1ecb-48df-b2c7-fc1860d7d326`) and two **v1.1.0** cloud builds are already queued/running:

- **iOS Build (`ios-simulator` `.app` archive)**: https://expo.dev/accounts/devunive/projects/pacex/builds/5525bae3-3671-4b00-bc7b-6fb41451fe30
- **Android Installable APK (`v1.1.0`, signed)**: https://expo.dev/accounts/devunive/projects/pacex/builds/cefbeff7-47f2-4edd-a9b9-4da57f7ec792

### Physical iPhone `.ipa` (Requires Interactive Apple Developer Login)
Apple requires a signed provisioning profile + device UDID from an Apple Developer account to install an `.ipa` on a physical iPhone. Run this single interactive command in your terminal to sign in with your Apple ID (with 2FA) and build the installable iPhone `.ipa`:

```bash
npx eas-cli@latest build --platform ios --profile preview
```

Once finished, download the `.ipa` from the Expo build link and save it here as `release/PaceX-v1.1.0.ipa`.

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
