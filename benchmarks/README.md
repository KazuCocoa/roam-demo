# Roam comparison protocol

Run `node benchmarks/matrix.mjs` from the repository root to print one JSON record per planned trial. Run `node --test benchmarks/matrix.test.mjs` to check coverage. These commands generate and validate the plan. Device execution is separate.

The tasks follow the [iOS](https://github.com/KazuCocoa/roam-ios-demo) and [Android](https://github.com/KazuCocoa/roam-android-demo) reference demos. Use only the fictional test data in the prompt.

1. Prepare the indicated build, accessibility setting and flow before timing. Start a fresh native session on the same device and OS for each paired comparison. Keep the agent, model, MCP configuration and keyboard settings fixed. Alternate which accessibility setting runs first across repetitions.
2. Check that the short flow starts at **Find a day trip** or that the extended search is empty. Give the agent only the prompt. Use ordinary Appium MCP snapshots and actions through the indicated driver. Avoid framework hooks, DOM access and coordinate scripts.
3. For the short flow, check **Choose a train** and **Review your trip** after taps one and two. Count extra taps as a failure. For the extended flow, record each validation check and the final reset separately.
4. Measure elapsed time from prompt submission through the final check. Record the build commit, device, OS, driver version, mode, flow, repetition, pass/fail, elapsed milliseconds, MCP call count and first failed step. Keep setup failures separate. Redact typed values from reports.
5. Compare pass counts over all attempted runs and median elapsed time and call count over successful runs within each pair. Report missing runs explicitly.

## Automated smoke checks

Use a dedicated test emulator or simulator with a fresh install in Standard mode. Copy smoke.mjs into a new tools directory outside the app and run the following from that directory.

```sh
npm install --no-save appium-mcp@3.22.13 @modelcontextprotocol/sdk@1.32.3
node smoke.mjs android SERIAL com.roamnative
node smoke.mjs ios UDID dev.roam.roamFlutter
```

Substitute the device and package or bundle identifier from the root README. The script creates a local session, verifies the destination ID difference, checks each heading through the native tree and deletes its session. It runs the short flow in both modes. Use the matrix prompts for extended trials. The iOS CI smoke jobs use Flutter simulator debug and React Native simulator release builds. Keep simulator checks separate from release performance measurements.
