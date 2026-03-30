# MoneyFlow Pro - Mobile App Build & Deployment Guide

## Overview
MoneyFlow Pro is built with Vue 3 + TypeScript + Capacitor, allowing deployment as both PWA and native Android APK.

---

## Prerequisites

### Required Software
- **Node.js** 16+ (with npm)
- **Java Development Kit (JDK)** 11+
- **Android Studio** 2022.1+ OR **Android SDK** (API 31+)
- **Gradle** 7.0+

### Installation Steps

#### Windows
```powershell
# Install Node.js from https://nodejs.org/

# Install Android SDK via Android Studio
# - Download from https://developer.android.com/studio
# - Install Android Studio
# - Open SDK Manager (Tools > SDK Manager)
# - Install: Android API 31 (or higher), Build Tools 31+, NDK

# Set ANDROID_HOME environment variable
setx ANDROID_HOME "C:\Users\YourUsername\AppData\Local\Android\Sdk"
setx JAVA_HOME "path\to\jdk"

# Restart PowerShell for env vars to take effect
```

---

## Project Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. First-Time Android Setup
```bash
# Add Android platform to Capacitor
npm run cap:add:android

# Or if already added, sync files
npm run cap:sync
```

---

## Building for Mobile

### Build Process

#### Step 1: Build Web Application
```bash
npm run build
```
This generates the web assets in the `dist/` folder.

#### Step 2: Copy Files to Android Project
```bash
npm run cap:copy
```

#### Step 3: Sync Dependencies
```bash
npm run cap:sync
```

#### Combined: Build & Prepare for APK
```bash
npm run cap:build
```

---

## Android APK Generation

### Option A: Debug APK (For Testing)

**From Command Line (Gradle):**
```bash
cd android
./gradlew assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`

**From Android Studio:**
1. Open Android Studio
2. File → Open → Select `android/` folder
3. Build → Build Bundle(s) / APK(s) → Build APK(s)
4. APK location shown in notification

### Option B: Release APK (For Distribution)

**Create Signing Configuration:**
1. In Android Studio: Build → Generate Signed Bundle/APK
2. Select APK
3. Create new keystore (or use existing)
4. Fill in key store details:
   - Key store path: `path/to/moneyflow.jks`
   - Password: (secure password)
   - Key alias: `moneyflow`
   - Key password: (secure password)

**Build Release APK:**
```bash
cd android
./gradlew assembleRelease
```
Output: `android/app/build/outputs/apk/release/app-release.apk`

**Via Command Line with Signing:**
```bash
cd android
./gradlew assembleRelease \
  -Pandroid.injected.signing.store.file=../path/to/moneyflow.jks \
  -Pandroid.injected.signing.store.password=YOUR_STORE_PASSWORD \
  -Pandroid.injected.signing.key.alias=moneyflow \
  -Pandroid.injected.signing.key.password=YOUR_KEY_PASSWORD
```

---

## Install & Test on Device

### Connect Physical Device
```bash
# Enable USB Debugging on Android device
# Settings → Developer Options → USB Debugging

# List connected devices
adb devices

# Install APK on device
adb install path/to/app-debug.apk

# Or via Android Studio:
# Connect device → Run button → Select device
npm run cap:open:android  # Opens Android Studio
```

### Test on Emulator
```bash
# List available AVDs (Android Virtual Devices)
emulator -list-avds

# Start emulator
emulator -avd Pixel_API_31

# Install APK when emulator is running
adb install path/to/app-debug.apk
```

---

## Mobile Features Verification Checklist

### ✅ Responsiveness
- [ ] Test on phones (small screens 360px)
- [ ] Test on tablets (large screens 768px+)
- [ ] Verify bottom navigation appears on mobile
- [ ] Verify hamburger menu is hidden on mobile
- [ ] Test landscape orientation

### ✅ Touch Interactions
- [ ] Buttons are at least 44px tall (tappable)
- [ ] Input fields are 44px+ for easy touch
- [ ] Long-press handling works (edit/delete)
- [ ] Tap regions don't overlap

### ✅ Notifications & Reminders
- [ ] Create reminder from Settings
- [ ] Enable notification permission prompt
- [ ] Test daily reminder notification
- [ ] Test weekly reminder notification
- [ ] Verify reminders persist after app restart

### ✅ Performance on Mobile
- [ ] App loads in < 3 seconds
- [ ] Scrolling is smooth (60fps)
- [ ] No memory leaks on prolonged use
- [ ] Offline functionality works
- [ ] Data syncs correctly

### ✅ Real Device Testing
- [ ] Test on actual Android device (not just emulator)
- [ ] Verify notifications display in notification center
- [ ] Test with various screen sizes
- [ ] Check battery/CPU usage is reasonable

---

## Key Mobile Improvements Made

### 1. **Touch-Friendly Buttons**
- All buttons now have minimum 44px height (iOS touch target standard)
- Proper focus rings for accessibility
- Better spacing on mobile

### 2. **Improved Input Fields**
- Larger touch targets (44px minimum height)
- Better visual feedback
- Mobile keyboard support

### 3. **Better Navigation**
- Hamburger menu hidden on mobile (redundant with bottom nav)
- Bottom navigation bar optimized for mobile
- Responsive header

### 4. **Notifications & Reminders**
- Integrated Capacitor Local Notifications
- Create daily/weekly/monthly reminders
- Reminders auto-schedule on app startup
- Quick preset reminders for common tasks

### 5. **Mobile Meta Tags**
- Added viewport-fit=cover for notch support
- user-scalable=no to prevent pinch zoom
- Mobile web app capable
- Apple-specific mobile tags

### 6. **Responsive Grid Layouts**
- Dashboard cards: 1 column on mobile, 3 on desktop
- Transaction list optimized for touch
- Settings page mobile-friendly

---

## Troubleshooting

### APK Installation Issues

**Issue: "Unknown app from unknown source"**
- Solution: Go to Apps → Settings → Unknown Sources (enable for APK source)

**Issue: "Parse error - package appears to be corrupt"**
```bash
# Clean build
cd android
./gradlew clean
cd ..
npm run cap:build
```

**Issue: Gradle build fails**
```bash
# Check Android SDK setup
echo %ANDROID_HOME%  # Should return valid path

# Update Gradle
cd android
./gradlew wrapper --gradle-version latest

# Try again
./gradlew assembleDebug
```

### Permission Issues on Device

**Notification Permission Denied:**
- Go to Settings → Apps → MoneyFlow Pro → Permissions
- Enable "Notifications" permission

**Storage Permission Issues:**
- Ensure app has Write/Read storage permissions
- Settings → Apps → MoneyFlow Pro → Permissions

### Emulator Issues

**Emulator not starting:**
```bash
# Reset emulator
emulator -avd Pixel_API_31 -wipe-data

# With GPU acceleration
emulator -avd Pixel_API_31 -gpu auto
```

---

## Performance Optimization

### For APK Size Reduction
```bash
# Enable code minification
# In vite.config.ts or build settings
build: {
  minify: 'terser',
  cssCodeSplit: true
}
```

### For Faster Loading
- Pre-configured service worker for offline caching
- SQL.js database loads in WebAssembly (fast)
- Lazy-loaded routes

### Battery & CPU Optimization
- Reminders use native OS scheduling (efficient)
- No background workers running by default
- Efficient database queries

---

## Distribution

### Google Play Store
1. Create Google Developer account ($25 one-time)
2. Prepare screenshots and app description
3. Generate release APK (signed)
4. Upload to Play Store Console
5. Set pricing and target regions
6. Submit for review (takes 1-3 hours usually)

### Direct APK Distribution
- Distribute signed APK directly to users
- Users install via file manager or custom app store
- No review process needed

### App Signing
```bash
# Key generation (one-time)
keytool -genkey -v -keystore moneyflow.jks -keyalg RSA -keysize 2048 -validity 10000 -alias moneyflow

# Use in release build (see Release APK section above)
```

---

## Development Tips

### Live Testing During Development
```bash
# Terminal 1: Start dev server with host flag
npm run dev -- --host

# Terminal 2: Use in Capacitor with live reload
# In capacitor.config.ts, set:
# server: {
#   url: "http://192.168.1.100:5173"
# }

npm run cap:sync
npm run cap:open:android
```

### Hot Reload in Android Studio
- Changes to web files auto-reload
- Make changes in src/ → save → reload browser in Android Studio WebView

### Debug Native Code
- Android Studio provides full debugger
- Breakpoints, variable inspection, etc.
- Logcat shows all logs

---

## Version Management

Current Version: **2.0.5**

To update version:
```bash
# Update in package.json
# Update in capacitor.config.ts (appName can include version)
# Rebuild APK
```

---

## Support & Resources

- **Capacitor Docs:** https://capacitorjs.com/
- **Android Studio Docs:** https://developer.android.com/
- **Vue 3 Docs:** https://vuejs.org/
- **Java/Kotlin for Android:** https://kotlinlang.org/

---

## Quick Checklist for Release

- [ ] Run `npm run build` successfully
- [ ] Test on Android emulator
- [ ] Test on real device
- [ ] Verify all notifications work
- [ ] Check responsive design
- [ ] Update version number
- [ ] Create signed release APK
- [ ] Test signed APK installs
- [ ] Verify features work after install
- [ ] Backup keystore file safely
- [ ] Ready for distribution

