# NGU 🌅 Never Give Up

Created by [Sam](https://github.com/sam-dev-161127) for students who want free focus tools. Plan a study session, schedule breaks, choose distractions to pause, and review the time you spend in each app.

## 📲 Install on Android

Download the [signed NGU 2.18 APK](./NGU-2.18.apk?raw=true) on a phone running Android 10 or later. Open the APK to install or update NGU. In NGU, open **Feature permissions** to enable the features you choose. To see your most-used apps, go to **Statistics → Screen time → Open usage access**.

## 🧩 Add a home-screen widget

Long-press an empty part of the Android home screen, choose **Widgets**, and look for **NGU**. Drag a widget to the home screen. Tap it to open the related screen.

| Widget | What it shows | Opens |
| --- | --- | --- |
| Focus timer | Countdown during a session or break | Focus |
| Daily goal | Recorded study minutes toward your goal | Home |
| Study streak | Consecutive days with a completed session | Statistics |
| Next task | Earliest unfinished task, with dated tasks first | Study |
| Last session | Session name, study time and completion status | Statistics |

## 🛠️ Build and contribute

Clone the repository. Open the `android` directory in Android Studio with Android SDK 35 and JDK 17. From the repository root with Gradle 8.9 installed, run the following command.

```sh
gradle -p android testDebugUnitTest assembleDebug
```

The installer is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Local builds use your own debug signing key. To build iOS, use Xcode and XcodeGen on macOS. From `ios`, run `xcodegen generate` and open `StudyGate.xcodeproj`. Device builds of the Screen Time features require Family Controls signing entitlements. The iOS target includes a Focus timer widget.

## 🧭 Find the code

| Area | Start here |
| --- | --- |
| Android screens and settings | [Shared interface](shared/studio.js) and [styles](shared/studio.css) |
| Timers and restrictions | [Android app classes](android/app/src/main/java/org/studygate/app) |
| Widget behavior | [FocusWidget.java](android/app/src/main/java/org/studygate/app/FocusWidget.java) and its provider subclasses |
| Widget layouts | [Android layout resources](android/app/src/main/res/layout) |
| App usage rankings | [ScreenTime.java](android/app/src/main/java/org/studygate/app/ScreenTime.java) |
| iOS app and extensions | [Swift sources](ios) |

To report a bug, include your Android or iOS version, the app version, and the shortest sequence of taps that reproduces it. For a change, fork the repository and open a pull request describing what you tested.

## 📄 Reuse

NGU’s original code is available under the [MIT License](LICENSE). You can study it, modify it, and distribute your own builds. Keep the license and copyright notice with copies. Bundled fonts retain their [upstream licenses](shared/font-licenses).
