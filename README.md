# Roam

Compare native accessibility trees while booking the same fictional day trip. The Flutter and React Native apps run offline. No payment or reservation is made.

| App | Android package | iOS bundle |
|---|---|---|
| [Flutter](apps/flutter) | dev.roam.roam_flutter | dev.roam.roamFlutter |
| [React Native](apps/react-native) | com.roamnative | org.reactjs.native.example.RoamNative |

## Try the benchmark

On **Find a day trip**, choose the switches before timing. Both default to off. Relaunch from a stopped process to restore defaults.

- **Extended form** adds destination search, traveler details, validation and a reset check.
- **Enhanced accessibility** adds stable control IDs and explicit roles and labels. Standard uses the framework defaults for booking controls. The settings themselves remain labeled in both modes. Expect the same visible task and trip data.

Choose **Lake Kawaguchi**, **08:30 Express**, then **Confirm trip**. Verify **Trip booked!** before resetting. The other short-flow choices intentionally stay on the current screen. Start over retains the switches and clears the booking.

Run `node --test benchmarks/matrix.test.mjs` and `node benchmarks/matrix.mjs` from the root. Follow the [comparison protocol](benchmarks/README.md) for all 16 trials. Use only synthetic values. The [implementation specification](roam-codex-implementation.md) lists acceptance criteria.

## Build

Use Node 24, JDK 17, Android SDK 36 with command-line tools and accepted licenses, Flutter 3.41.6 and, for iOS, macOS with Xcode and CocoaPods. Set ANDROID_HOME and JAVA_HOME. Use a short checkout path on Windows for CMake. The Android release variants use local debug signing for demo installs only.

### Flutter

From apps/flutter run

```sh
flutter pub get
flutter analyze
flutter test
flutter build apk --release
adb -s SERIAL install -r build/app/outputs/flutter-apk/app-release.apk
# macOS, unsigned device build
flutter build ios --release --no-codesign
# Simulator smoke test, debug only
flutter build ios --simulator --debug
xcrun simctl install booted build/ios/iphonesimulator/Runner.app
```

For release device testing, set a team and unique bundle ID in ios/Runner.xcworkspace and run `flutter run --release -d DEVICE`. Record the actual bundle ID and build type.

### React Native

From apps/react-native run

```sh
npm ci
npx tsc --noEmit
npm test -- --runInBand
./android/gradlew -p android assembleRelease -PreactNativeArchitectures=x86_64,arm64-v8a
adb -s SERIAL install -r android/app/build/outputs/apk/release/app-release.apk
# macOS
cd ios
pod install
xcodebuild -workspace RoamNative.xcworkspace -scheme RoamNative -configuration Release \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath build CODE_SIGNING_ALLOWED=NO build
xcrun simctl install booted build/Build/Products/Release-iphonesimulator/RoamNative.app
```

Use android/gradlew.bat in PowerShell. Release embeds the JS bundle. No Metro process is needed.

## Appium MCP

Start `npx -y appium-mcp@3.22.13` as an MCP stdio server in your client. Use one dedicated emulator or simulator. Create a session with the installed app and its actual UDID. Replace the package or bundle ID for the second app. Use an XCUITest host with Xcode and working WebDriverAgent for iOS.

```json
{"platformName":"Android","appium:automationName":"UiAutomator2","appium:udid":"SERIAL","appium:appPackage":"com.roamnative","appium:appActivity":".MainActivity"}
```

```json
{"platformName":"iOS","appium:automationName":"XCUITest","appium:udid":"UDID","appium:bundleId":"dev.roam.roamFlutter"}
```

Stay in NATIVE_APP. Read the source, locate the visible control and tap it, then refresh the source before the next action. Inspect the actual name, text, role and resource ID. In Enhanced mode look for place_lake, express, confirm and reset. For the form inspect destination, search, name, email, pin, review and error. Check PIN masking with synthetic input. Avoid assuming that a test ID is an accessibility label. Record missing attributes and extra actions.

## Native baselines

Each directory is a snapshot. Follow the included README from inside its directory for platform-specific launch and web options. The source repositories remain independent.

| Snapshot | Source commit | Git tree |
|---|---|---|
| [iOS](apps/native-ios/README.md) | [9574d4e](https://github.com/KazuCocoa/roam-ios-demo/commit/9574d4ec89a743ac885d70434a125b3a7d5b94bd) | dee6b16560cd164660d9d2f75e795d8d2234197a |
| [Android](apps/native-android/README.md) | [22b404a](https://github.com/KazuCocoa/roam-android-demo/commit/22b404a98c4b17a51b528b21ec2524e6fac4a331) | fd763f2eb647efddec1f07906e7110d615e6ec29 |

Verify with `git rev-parse HEAD:apps/native-ios HEAD:apps/native-android`.
