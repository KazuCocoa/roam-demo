import { pathToFileURL } from 'node:url';

const tasks = {
  short: 'Choose Lake Kawaguchi, then 08:30 Express, then Confirm trip. Verify the exact heading "Trip booked!" after exactly three taps. Leave the ticket visible.',
  extended: 'Search for zzdemo and verify "No trips found." Replace the query with kawa. Verify Lake Kawaguchi is the only result. Select it and choose 08:30 Express. Tap Review and verify a missing name error. Enter Demo Birch and badmail in the traveler and email fields. Tap Review and verify an email error. Replace the email with birch@example.invalid. Tap Review and verify a four-digit PIN error. Enter the fictional PIN 7391. Tap Review, confirm the trip and verify the exact heading "Trip booked!" Tap Start over and verify the search screen returns.',
};

export function* matrix() {
  for (const framework of ['Flutter', 'React Native']) {
    for (const [platform, driver] of [['iOS', 'XCUITest'], ['Android', 'UiAutomator2']]) {
      for (const [flow, task] of Object.entries(tasks)) {
        for (const accessibility of ['Standard', 'Enhanced']) {
          yield {
            framework, platform, driver, flow, accessibility,
            prompt: 'Use Appium MCP in NATIVE_APP for this offline simulation. Stay in the app and leave the session running. ' +
              task + ' Report each check without quoting form inputs. Stop at the first failed check.',
          };
        }
      }
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const run of matrix()) console.log(JSON.stringify(run));
}
