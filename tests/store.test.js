const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const mem = {};
const ctx = {
  window: {}, console, Date, Math, Set, JSON, parseInt, String, Number, Object, Array,
  addEventListener: () => {},
  localStorage: { getItem: (k) => mem[k] || null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } }
};
ctx.window = ctx;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8'), ctx);
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'store.js'), 'utf8'), ctx);

const { QLStore, QLSeed } = ctx;
const today = QLSeed.getTodayISO();
const loginRes = QLStore.login('customer@queueless.app', 'password123', 'CUSTOMER');
assert.strictEqual(loginRes.ok, true);
assert.strictEqual(loginRes.user.name, 'Dhanushya Muthumani');
const openSlot = QLStore.getSlotAvailability('s-1', today).find((s) => !s.full);
const bookRes = QLStore.bookAppointment({ centreId: 'c-1', serviceId: 's-1', date: today, slot: openSlot.slot, notes: 'unit-test', customer: loginRes.user });
assert.strictEqual(bookRes.appointment.token, 'A-019');
assert.strictEqual(QLStore.callNextToken('c-1').next.token, 'A-015');
console.log('PASS: All QueueLess store unit tests succeeded.');
