# Roam cross-platform implementation specification

## Goal

Maintain an offline mobile automation benchmark in KazuCocoa/roam-demo. Start with the accompanying roam-demo-monorepo.zip. Work on a feature branch and keep the pull request in draft until the build and device evidence has been reviewed. Never push to the reference repositories. All trips are fictional. No booking, payment, account, analytics or network service is required for the task.

## Source boundary

Preserve the original SwiftUI and Android Views demos, including their web assets and test tools, as unmodified snapshots under apps/native-ios and apps/native-android. Record commit and tree IDs in the README. Keep framework-specific dependencies isolated in apps/flutter and apps/react-native. Changes to the benchmark must preserve the reference prompts and expected visible results.

## Acceptance criteria

1. Both new apps run on Android and iOS. Start in Standard mode on Find a day trip. Configure Extended form and Enhanced accessibility before timing. Changing flows clears stale search results. Start over resets all trip data and retains the comparison settings.
2. Match the original three-tap flow. Only Lake Kawaguchi and 08:30 Express advance from their respective lists. Other short-flow choices leave the current screen unchanged. Confirm trip displays the exact heading Trip booked! and a simulated ticket.
3. Extended search trims whitespace and matches case-insensitive substrings of Lake Kawaguchi, Hakone and Nikko. Clear results on edit. Check the empty result, single result, selected train and ordered form errors in benchmarks/matrix.mjs. Accept any four ASCII digits. Mask the PIN, discard form data on successful review and never display those values on the ticket.
4. Use stock accessibility behavior for the Standard booking controls. Enhanced mode adds stable identifiers and explicit semantics without changing task content, layout or navigation. Inspect the platform tree for button names, input editability, headers, errors and secure input. Record platform differences. Do not infer device behavior from widget tests.
5. Run normal Appium MCP interactions in NATIVE_APP with UiAutomator2 or XCUITest. Use no Flutter driver, React Native test bridge, hidden navigation, DOM access or hard-coded coordinates. Only claim evidence-grounded success after observing the exact success heading. Keep reset outside the short task.
6. Run the common matrix, Flutter analysis and widget tests, TypeScript and Jest checks, and release builds for each target. Capture device and tool versions and distinguish compilation, installation, automation checks and measured trials. Record skipped checks and reasons. Use synthetic data and exclude raw form inputs from reports.
7. Deliver source, lockfiles, build instructions, CI and a draft pull request with reproducible results. Exclude build products, credentials, local SDK paths and signing keys from the source archive.

This specification was reconstructed from the original discussion and reference apps. The archive accompanying this revision contains the regenerated implementation.
