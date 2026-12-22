/**
 * QueueLess – Automated Unit Tests for Extended Modules
 * Covers: QLPass, QLCalendar, QLPeakHours, QLAudio, and Feedback/Ratings
 * Run: node tests/modules.test.js
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const mem = {};
const ctx = {
  window: {},
  document: { readyState: 'loading', addEventListener: () => {}, querySelectorAll: () => [], getElementById: () => null },
  console,
  Date,
  Math,
  Set,
  JSON,
  parseInt,
  String,
  Number,
  Object,
  Array,
  Boolean,
  addEventListener: () => {},
  localStorage: {
    getItem: (k) => mem[k] || null,
    setItem: (k, v) => { mem[k] = String(v); },
    removeItem: (k) => { delete mem[k]; }
  }
};
ctx.window = ctx;

const load = (file) => vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), ctx);
load('data.js');
load('store.js');
load('qr-pass.js');
load('calendar-export.js');
load('peak-hours.js');
load('audio-prefs.js');

// 1. QLPass deterministic pass code & SVG output
const code1 = ctx.QLPass.buildPassCode('A-018', '2026-12-22');
const code2 = ctx.QLPass.buildPassCode('A-018', '2026-12-22');
assert.strictEqual(code1, code2, 'Pass code should be deterministic');
assert.ok(code1.startsWith('QL-A-018-'), 'Pass code should include token');
assert.ok(ctx.QLPass.renderSVG(code1, 120).includes('<svg'), 'SVG pass should render markup');

// 2. QLCalendar date parsing
const dt = ctx.QLCalendar.parseSlotToDate('2026-12-22', '02:30 PM');
assert.strictEqual(dt.getHours(), 14, '02:30 PM should parse to hour 14');
assert.strictEqual(dt.getMinutes(), 30, '02:30 PM should parse to 30 mins');
assert.strictEqual(ctx.QLCalendar.toICSDate(dt), '20261222T143000');

// 3. QLPeakHours slot aggregation
const best = ctx.QLPeakHours.findBestSlot('c-1');
assert.ok(best && best.slot, 'Best slot should be found');
assert.ok(ctx.QLPeakHours.renderSVG('c-1').includes('<rect'), 'Peak hours SVG should draw bars');

// 4. QLAudio preferences persistence
ctx.QLAudio.savePrefs({ preset: 'bell', volume: 0.25 });
assert.strictEqual(ctx.QLAudio.getPrefs().preset, 'bell');
const muted = ctx.QLAudio.toggleMute();
assert.strictEqual(muted.muted, true);

// 5. Feedback submission & centre rating update
const fbRes = ctx.QLStore.submitFeedback({
  appointmentId: 'apt-101',
  rating: 5,
  comment: 'Smooth experience!',
  userId: 'u-cust-3'
});
assert.strictEqual(fbRes.ok, true);
assert.strictEqual(ctx.QLStore.getFeedbackForAppointment('apt-101').rating, 5);

console.log('PASS: All extended QueueLess module tests succeeded.');
