// Run: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { status, weekRows } = require('./hours.js');

const NY = 'America/New_York';
const week = (d, tz = NY) => ({ tz, d });
// Week of Sun 2026-12-06 .. Sat 2026-12-12 (EST, UTC-5); Dec 13 is the next Sunday.
const at = (s) => new Date(s + '-05:00');

const lunchDinner = week({ 0: [['11:00', '21:30']], 1: [], 2: [['11:00', '14:00'], ['17:00', '22:00']], 3: [['11:00', '14:00'], ['17:00', '22:00']], 4: [['11:00', '14:00'], ['17:00', '22:00']], 5: [['11:00', '14:00'], ['17:00', '23:00']], 6: [['11:00', '23:00']] });
const bar = week({ 0: [], 1: [], 2: [], 3: [], 4: [], 5: [['17:00', '02:00']], 6: [['17:00', '02:00']] });

test('open mid-shift, with closing time', () => {
  assert.deepEqual(status(lunchDinner, at('2026-12-09T12:00')), { state: 'open', detail: 'Closes 2 PM' });
  assert.deepEqual(status(lunchDinner, at('2026-12-06T20:00')), { state: 'open', detail: 'Closes 9:30 PM' });
});

test('note is display-only and does not affect status', () => {
  assert.deepEqual(status({ ...lunchDinner, note: 'Bar open later.' }, at('2026-12-09T12:00')), { state: 'open', detail: 'Closes 2 PM' });
  assert.equal(weekRows({ ...lunchDinner, note: 'Bar open later.' }, at('2026-12-09T12:00'))[2].text, '11 AM – 2 PM, 5 – 10 PM');
});

test('before open today', () => {
  assert.deepEqual(status(lunchDinner, at('2026-12-09T10:59')), { state: 'closed', detail: 'Opens 11 AM' });
});

test('after close shows next day', () => {
  assert.deepEqual(status(lunchDinner, at('2026-12-09T23:00')), { state: 'closed', detail: 'Opens Thu 11 AM' });
});

test('boundaries: open at opening minute, closed at closing minute', () => {
  assert.equal(status(lunchDinner, at('2026-12-09T11:00')).state, 'open');
  assert.equal(status(lunchDinner, at('2026-12-09T13:59')).state, 'open');
  assert.equal(status(lunchDinner, at('2026-12-09T14:00')).state, 'closed');
});

test('split shift gap', () => {
  assert.deepEqual(status(lunchDinner, at('2026-12-09T15:00')), { state: 'closed', detail: 'Opens 5 PM' });
  assert.deepEqual(status(lunchDinner, at('2026-12-09T17:00')), { state: 'open', detail: 'Closes 10 PM' });
});

test('closed day', () => {
  assert.deepEqual(status(lunchDinner, at('2026-12-07T12:00')), { state: 'closed', detail: 'Opens Tue 11 AM' });
});

test('overnight: after-midnight portion belongs to the previous day', () => {
  assert.deepEqual(status(bar, at('2026-12-11T22:00')), { state: 'open', detail: 'Closes 2 AM' }); // Fri night
  assert.deepEqual(status(bar, at('2026-12-12T01:00')), { state: 'open', detail: 'Closes 2 AM' }); // Sat 1 AM, Fri span
  assert.deepEqual(status(bar, at('2026-12-12T02:00')), { state: 'closed', detail: 'Opens 5 PM' }); // exactly at close
  assert.deepEqual(status(bar, at('2026-12-13T01:59')), { state: 'open', detail: 'Closes 2 AM' }); // Sun, Sat span wraps the week
  assert.deepEqual(status(bar, at('2026-12-13T02:00')), { state: 'closed', detail: 'Opens Fri 5 PM' });
  assert.deepEqual(status(bar, at('2026-12-10T01:00')), { state: 'closed', detail: 'Opens Fri 5 PM' }); // Thu 1 AM: Wed closed
});

test('24 hours', () => {
  const allDay = week(Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, [['00:00', '00:00']]])));
  assert.deepEqual(status(allDay, at('2026-12-09T03:00')), { state: 'open', detail: 'Open 24 hours' });
  assert.ok(weekRows(allDay, at('2026-12-09T03:00')).every((r) => r.text === 'Open 24 hours'));
  const fridayOnly = week({ 0: [], 1: [], 2: [], 3: [], 4: [], 5: [['00:00', '00:00']], 6: [] });
  assert.deepEqual(status(fridayOnly, at('2026-12-11T09:00')), { state: 'open', detail: 'Closes 12 AM' });
  assert.deepEqual(status(fridayOnly, at('2026-12-12T00:00')), { state: 'closed', detail: 'Opens Fri 12 AM' });
});

test('uses the restaurant time zone, not the viewer offset', () => {
  const instant = new Date('2026-12-09T17:00:00Z'); // 12:00 in New York, 09:00 in Los Angeles
  assert.equal(status(lunchDinner, instant).state, 'open');
  assert.deepEqual(status({ ...lunchDinner, tz: 'America/Los_Angeles' }, instant), { state: 'closed', detail: 'Opens 11 AM' });
  const saved = process.env.TZ;
  try {
    for (const tz of ['Asia/Tokyo', 'Pacific/Kiritimati', 'UTC']) {
      process.env.TZ = tz;
      assert.deepEqual(status(lunchDinner, instant), { state: 'open', detail: 'Closes 2 PM' }, tz);
    }
  } finally {
    if (saved === undefined) delete process.env.TZ;
    else process.env.TZ = saved;
  }
});

test('DST transition days', () => {
  // Spring forward Sun 2026-03-08: 15:00Z is 11:00 EDT (offset math with EST would say 10:00).
  assert.equal(status(lunchDinner, new Date('2026-03-08T15:00:00Z')).state, 'open');
  assert.deepEqual(status(lunchDinner, new Date('2026-03-08T14:30:00Z')), { state: 'closed', detail: 'Opens 11 AM' });
  // Fall back Sun 2026-11-01: 15:30Z is 10:30 EST (offset math with EDT would say 11:30).
  assert.deepEqual(status(lunchDinner, new Date('2026-11-01T15:30:00Z')), { state: 'closed', detail: 'Opens 11 AM' });
  // Bar's Saturday span runs through the repeated 1 AM hour.
  assert.equal(status(bar, new Date('2026-11-01T06:30:00Z')).state, 'open'); // 1:30 EST, second pass
});

test('unknown: missing or invalid data never guesses', () => {
  const bad = [undefined, null, {}, { tz: NY }, week({ 0: [] }), week({ ...bar.d, 3: [['25:00', '02:00']] }), week({ ...bar.d, 3: [['5pm', '2am']] }), week(bar.d, 'Not/AZone'), { d: bar.d }];
  for (const h of bad) {
    assert.deepEqual(status(h, at('2026-12-09T12:00')), { state: 'unknown' }, JSON.stringify(h));
    assert.equal(weekRows(h, at('2026-12-09T12:00')), null);
  }
});

test('weekRows lists Mon..Sun with today highlighted', () => {
  const rows = weekRows(lunchDinner, at('2026-12-09T12:00'));
  assert.deepEqual(rows.map((r) => r.day), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  assert.deepEqual(rows.filter((r) => r.today).map((r) => r.day), ['Wed']);
  assert.equal(rows[0].text, 'Closed');
  assert.equal(rows[2].text, '11 AM – 2 PM, 5 – 10 PM');
  assert.equal(rows[6].text, '11 AM – 9:30 PM');
  const barRows = weekRows(bar, at('2026-12-12T01:00'));
  assert.equal(barRows[4].text, '5 PM – 2 AM');
  assert.deepEqual(barRows.filter((r) => r.today).map((r) => r.day), ['Sat']);
  assert.equal(weekRows(week({ ...bar.d, 1: [['09:00', '11:30'], ['18:00', '24:00']] }), at('2026-12-09T12:00'))[0].text, '9 – 11:30 AM, 6 PM – 12 AM');
});
