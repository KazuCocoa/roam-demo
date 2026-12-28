import test from 'node:test';
import assert from 'node:assert/strict';
import { matrix } from './matrix.mjs';

test('each platform uses its native driver and every comparison has identical instructions', () => {
  const runs = [...matrix()];
  assert.equal(runs.length, 16);
  for (const framework of ['Flutter', 'React Native']) {
    for (const platform of ['Android', 'iOS']) {
      for (const flow of ['short', 'extended']) {
        const pair = runs.filter(r => r.framework === framework && r.platform === platform && r.flow === flow);
        assert.deepEqual(pair.map(r => r.accessibility).sort(), ['Enhanced', 'Standard']);
        for (const run of pair) {
          assert.equal(run.driver, platform === 'Android' ? 'UiAutomator2' : 'XCUITest');
          assert.match(run.prompt, /NATIVE_APP/);
          assert.match(run.prompt, /"Trip booked!"/);
          assert.equal(run.prompt, runs.find(r => r.flow === flow).prompt);
        }
      }
    }
  }
});
