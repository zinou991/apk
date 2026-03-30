# 🚀 Quick APK Build Guide

## 5-Minute Setup (First Time Only)

### Prerequisites Check
```bash
# Check Node.js
node --version     # Should be 16+

# Check Java
java -version      # Should be 11+

# Check Android SDK installed
# Settings → Tools → SDK Manager (in Android Studio)
```

### Install Dependencies
```bash
npm install
```

---

## Build Process

### 1. Build Web App
```bash
npm run build
```
✅ Creates `dist/` folder with optimized web files

### 2. Prepare for Android
```bash
npm run cap:build
```
✅ Copies files to android project and syncs Capacitor

### 3. Generate APK

#### Via Android Studio (Easiest):
```bash
npm run cap:open:android
```
1. Opens Android Studio
2. Click **Build** → **Build APK(s)**
3. Wait for build to complete
4. APK location shown in notification

#### Via Command Line:
```bash
cd android
./gradlew assembleDebug        # Debug APK (faster)
# OR
./gradlew assembleRelease      # Release APK (with signing)
```

---

## Install & Test

### On Physical Device:
```bash
# Connect device via USB with debugging enabled

# Check device connected
adb devices

# Install APK
adb install path/to/app-debug.apk

# Or directly from Android Studio: Run → Select Device
```

### On Emulator:
```bash
# Start emulator first (from Android Studio)
# Then install
adb install path/to/app-debug.apk
```

---

## Key Build Commands

```bash
# One command: build web + prepare Android
npm run cap:build

# Or separate:
npm run build              # Build web assets
npm run cap:copy           # Copy to android/
npm run cap:sync           # Sync Capacitor

# Open Android Studio
npm run cap:open:android

# For release (needs signing)
npm run cap:sync           # Ensure latest
cd android
./gradlew assembleRelease
```

---

## Debug APK vs Release APK

| Feature | Debug | Release |
|---------|-------|---------|
| Build Time | ~2 min | ~5 min |
| Testing | ✅ Use this | - |
| Distribution | ❌ No | ✅ Use this |
| Signed | ❌ No | ✅ Yes |
| Size | ~50MB | ~45MB |
| Install | Easy | Need signing key |

---

## APK Locations

### Debug:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### Release:
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## Signing for Release (Google Play)

### One-Time Key Generation:
```bash
keytool -genkey -v -keystore moneyflow.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias moneyflow
```
- **Prompted for**: password, name, organization, country
- **Output**: `moneyflow.jks` (save securely!)

### Sign Release APK:
```bash
cd android
./gradlew assembleRelease \
  -Pandroid.injected.signing.store.file=../path/to/moneyflow.jks \
  -Pandroid.injected.signing.store.password=YOUR_PASSWORD \
  -Pandroid.injected.signing.key.alias=moneyflow \
  -Pandroid.injected.signing.key.password=YOUR_PASSWORD
```

---

## Troubleshooting

### ❌ Gradle Build Fails
```bash
cd android
./gradlew clean
cd ..
npm run cap:build
```

### ❌ APK File Not Found
```bash
# Ensure build completed successfully
# Check output in Android Studio Build window
# Try: Build → Rebuild Project
```

### ❌ Device Not Recognized
```bash
# Enable USB Debugging on device
# Settings → Developer Options → USB Debugging

# Authorize device
adb devices   # Authorize popup should appear on device
```

### ❌ Installation Fails
```bash
# Uninstall first
adb uninstall com.moneyflow.app

# Then install
adb install path/to/new-app-debug.apk
```

---

## Verification Checklist

After build:
- [ ] APK file exists (~50MB)
- [ ] File not corrupted (try opening with archive manager)
- [ ] Device/emulator connected
- [ ] Can install successfully
- [ ] App launches without crash
- [ ] Notifications work
- [ ] Reminders appear

---

## Distribution

### Share Debug APK:
```bash
# For testing with users
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Then copy file to share:
# android/app/build/outputs/apk/debug/app-debug.apk
```

### Upload to Play Store:
1. Create Google Developer account ($25)
2. Sign APK (see Signing above)
3. Go to Google Play Console
4. Create new app
5. Upload signed APK
6. Add screenshots, description
7. Submit for review (1-3 hours)

---

## Version Bumping

For each release:

### Update Version:
```js
// package.json
"version": "2.0.6"  // was 2.0.5
```

### Rebuild:
```bash
npm run cap:build
```

### Generate APK and distribute

---

## Next Build (Faster)

```bash
# Just do this for updates:
npm run build && npm run cap:build

# Then regenerate APK in Android Studio
```

---

## Common Questions

**Q: Do I need Android Studio?**
A: For easier builds yes, but CLI works too.

**Q: How big is the APK?**
A: ~50MB (can optimize to ~45MB for release)

**Q: Can I install on any Android?**
A: API 30+ (Android 11+) required

**Q: How do I update an app?**
A: Just build new APK with same app ID and increment version. Users can update.

**Q: Is signing required?**
A: Only for Play Store. Debug APK works for direct distribution among trusted users.

---

## Quick Reference

```bash
# Full build pipeline:
npm run build && npm run cap:build && npm run cap:open:android
```

Then in Android Studio: **Build → Build APK(s)**

---

**For detailed instructions, see BUILD_&_MOBILE_GUIDE.md**

