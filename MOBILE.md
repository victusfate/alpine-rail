# Alpine Rail for iOS and Android

The Capacitor projects ship the same game as [Alpine Rail on the web](https://victusfate.github.io/alpine-rail/). All five levels, soundtracks, voices and train parts are in the app. No game server or account is needed. Each app stores its own train and records on the device. It does not import the Home Screen web app’s progress.

| Setting | Value |
|---|---|
| App name | Alpine Rail |
| Provisional bundle ID and Android application ID | `io.github.victusfate.alpinerail` |
| Initial version and build | 1.0.0 (1) |
| iPhone and iPad | iOS 15+, Swift Package Manager |
| Android | API 24+, target 36, WebGL 2 capable WebView |

## Prepare a checkout

Use Node 22 or newer. From the repository root run the following after cloning.

```sh
npm ci
npm test
npm run mobile:sync
```

Sync builds the game into `docs/` and copies it into both native projects. Repeat it after changing the game. The native apps skip web service worker updates. Installed store versions receive changes through new store builds. The web app still updates through GitHub Pages.

## iPhone and iPad

On a Mac with Xcode 26+ run `npm run mobile:ios`. Let Xcode resolve the Swift packages. Select **App** and an iPad or iPhone simulator, then press Run. A simulator build needs no Apple Developer account. To compile without signing from Terminal, use the following command after syncing.

```sh
xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath ios/App/build CODE_SIGNING_ALLOWED=NO build
```

For a physical device, select your team in **Signing & Capabilities**. For TestFlight or the App Store, confirm the identifier, set version and build in the App target, select a generic iOS device, then choose **Product → Archive** and **Distribute App**. Distribution needs a paid Apple Developer membership and an App Store Connect record.

## Android

Use Android Studio with SDK 36 and JDK 21. Run `npm run mobile:android`, select a device or emulator with hardware graphics and an updated WebView, and press Run. To build from a synced checkout on macOS or Linux, use the following.

```sh
cd android
./gradlew :app:assembleDebug :app:bundleRelease
```

On Windows use `gradlew.bat`. The test APK is at `android/app/build/outputs/apk/debug/app-debug.apk`. Debug signing keys vary between machines. Uninstalling a test build to switch keys erases its local progress.

The bundle at `android/app/build/outputs/bundle/release/app-release.aab` is unsigned. For Google Play, set versionCode and versionName in `android/app/build.gradle`. Use **Build → Generate Signed Bundle / APK → Android App Bundle** with your private upload key and select release. Upload the signed AAB to a Play Console testing track.

## Before submitting

- Confirm both identifiers before reserving them. If changed, update capacitor.config.json, both Xcode build configurations, the Android application ID, string resources and Android test. Use the Android Studio refactor tool for any Java namespace change.
- Keep signing keys and store credentials out of this public repository. Back up the upload key privately.
- Test a first launch in airplane mode, rotations, audio after tapping Power, background and resume, braking, all five levels, and saved trains on physical devices.
- Prepare store screenshots, age ratings, support and privacy URLs, and accurate privacy disclosures. Review the sharing link and any parental gate requirements before selecting Apple’s Kids Category or a children’s audience on Google Play.
