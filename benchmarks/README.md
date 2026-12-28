# Roam comparison protocol

Run `node benchmarks/matrix.mjs` from the repository root to print one JSON record per planned trial. Run `node --test benchmarks/matrix.test.mjs` to check coverage. These commands generate and validate the plan. Device execution is separate.

The tasks follow the [iOS](https://github.com/KazuCocoa/roam-ios-demo) and [Android](https://github.com/KazuCocoa/roam-android-demo) reference demos. Use only the fictional test data in the prompt.

1. Prepare the indicated build, accessibility setting and flow before timing. Start a fresh native session on the same device and OS for each paired comparison. Keep the agent, model, MCP configuration and keyboard settings fixed. Alternate which accessibility setting runs first across repetitions.
2. Check that the short flow starts at **Find a day trip** or that the extended search is empty. Give the agent only the prompt. Use ordinary Appium MCP snapshots and actions through the indicated driver. Avoid framework hooks, DOM access and coordinate scripts.
3. For the short flow, check **Choose a train** and **Review your trip** after taps one and two. Count extra taps as a failure. For the extended flow, record each validation check and the final reset separately.
4. Measure elapsed time from prompt submission through the final check. Record the build commit, device, OS, driver version, mode, flow, repetition, pass/fail, elapsed milliseconds, MCP call count and first failed step. Keep setup failures separate. Redact typed values from reports.
5. Compare pass counts over all attempted runs and median elapsed time and call count over successful runs within each pair. Report missing runs explicitly.
