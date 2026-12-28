// Standalone MCP client for a dedicated simulator/emulator with Roam installed.
import assert from 'node:assert/strict';
import {setTimeout as wait} from 'node:timers/promises';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';

const [platform, udid, app] = process.argv.slice(2);
assert(['ios','android'].includes(platform) && udid && app, 'Expected platform, UDID, installed app ID');
const ios = platform === 'ios';
const capabilities = {
  'appium:udid': udid,
  'appium:automationName': ios ? 'XCUITest' : 'UiAutomator2',
  ...(ios ? {'appium:bundleId': app, 'appium:deviceName': 'iPhone', 'appium:wdaLaunchTimeout': 180000}
    : {'appium:appPackage': app, 'appium:appActivity': '.MainActivity'}),
};
const client = new Client({name:'roam-smoke', version:'1'});
const server = new StdioClientTransport({
  command: process.execPath,
  args: ['node_modules/appium-mcp/dist/index.js'],
  env: {...process.env, NO_UI:'true'},
  stderr: 'inherit',
});
async function call(name, args) {
  const result = await client.callTool({name, arguments: args}, undefined, {timeout: 300000});
  const text = result.content.map(item => item.text).join(' ');
  if (result.isError) throw Error(name + ' failed. ' + text.slice(0, 800));
  return text;
}
async function find(label, prefix = false) {
  const fields = ios ? ['@label','@name'] : ['@text','@content-desc'];
  const condition = fields.map(key => prefix ? 'starts-with('+key+',"'+label+'")' : key+'="'+label+'"').join(' or ');
  // React Native renders a separate static caption with the switch's label.
  // Flutter can expose the entire settings row as a single accessible node.
  const toggle = label === 'Enhanced accessibility';
  const type = toggle && !ios ? 'android.widget.Switch' : '*';
  const interactive = toggle && ios ? ' and not(self::XCUIElementTypeStaticText)' : '';
  const selector = '//' + type + '[(' + condition + ')' + interactive + ']';
  for (let i=0; i<8; ++i) {
    const body = await call('appium_find_elements', {strategy:'xpath', selector});
    const id = JSON.parse(body).elements[0]?.elementId;
    if (id) return id;
    await wait(600);
  }
  throw Error('Could not locate ' + label);
}
async function tap(label) {
  const elementUUID = await find(label, true);
  await call('appium_gesture', {action:'tap', elementUUID});
  await wait(500);
}
try {
  await client.connect(server);
  await call('appium_session_management', {action:'create', platform, capabilities:JSON.stringify(capabilities)});
  try {
    for (const enhanced of [false, true]) {
      await find('Find a day trip');
      if (enhanced) await tap('Enhanced accessibility');
      const source = await call('appium_get_page_source', {});
      const hasId = source.includes('place_lake');
      console.log({platform, app, enhanced, hasId});
      assert.equal(hasId, enhanced, 'Unexpected destination identifier exposure');
      for (const [control, heading] of [
        ['Lake Kawaguchi', 'Choose a train'],
        ['08:30 Express', 'Review your trip'],
        ['Confirm trip', 'Trip booked!'],
        ['Start over', 'Find a day trip'],
      ]) {
        await tap(control);
        await find(heading);
        console.log('Verified', heading);
      }
    }
  } finally {
    await call('appium_session_management', {action:'delete'});
  }
} finally {
  await client.close();
}
