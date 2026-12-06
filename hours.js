// Open/closed logic for restaurant cards. Pure functions, no DOM.
// Hours shape: {"tz":"America/New_York","d":{"0":[["11:00","22:00"]],"1":[],...,"6":[...]}}
// Keys 0=Sunday..6=Saturday. Each [open, close] is local 24h "HH:MM"; close <= open runs past
// midnight (["17:00","02:00"], ["00:00","00:00"] = 24 hours). [] = closed. Missing/invalid = unknown.
// Optional "note" (string) is display-only; the page shows it under the weekly hours.
(function () {
  const DAY = 1440, WEEK = 7 * DAY;
  const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const fmts = {};

  const mins = (s) => {
    const m = /^([01]\d|2[0-4]):([0-5]\d)$/.exec(s);
    return m && m[1] * 60 + +m[2] <= DAY ? m[1] * 60 + +m[2] : null;
  };

  // Weekly spans in minutes since Sunday 00:00 local, or null when the data is not usable.
  function spans(hours) {
    const d = hours && hours.d;
    if (!d || typeof hours.tz !== 'string') return null;
    const out = [];
    for (let day = 0; day < 7; day++) {
      const list = d[day];
      if (!Array.isArray(list)) return null;
      for (const pair of list) {
        const o = mins(pair && pair[0]), c = mins(pair && pair[1]);
        if (o == null || c == null) return null;
        out.push({ day, s: day * DAY + o, e: day * DAY + c + (c <= o ? DAY : 0) });
      }
    }
    return out.sort((a, b) => a.s - b.s);
  }

  // Restaurant-local weekday and minute of day, read from the zone itself (DST-safe).
  function local(tz, now) {
    const f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
    const p = {};
    for (const x of f.formatToParts(now)) p[x.type] = x.value;
    const day = NAMES.indexOf(p.weekday);
    return { day, t: day * DAY + (+p.hour % 24) * 60 + +p.minute };
  }

  function clock(m) {
    m %= DAY;
    const h = Math.floor(m / 60), mm = m % 60;
    return (h % 12 || 12) + (mm ? ':' + String(mm).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM');
  }

  function range(s, e) {
    if (e - s >= DAY) return 'Open 24 hours';
    const a = clock(s), b = clock(e);
    // "5 – 10 PM" when both ends share a meridiem before midnight; overnight spans keep both.
    const sameDay = e < (Math.floor(s / DAY) + 1) * DAY;
    return (sameDay && a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a) + ' – ' + b;
  }

  function prep(hours, now) {
    const list = spans(hours);
    if (!list) return null;
    try { return { list, ...local(hours.tz, now) }; } catch (e) { return null; } // bad tz
  }

  // {state:'open'|'closed'|'unknown', detail?: 'Closes 9 PM' | 'Opens 11 AM' | 'Opens Tue 11 AM'}
  function status(hours, now) {
    const x = prep(hours, now || new Date());
    if (!x) return { state: 'unknown' };
    const { list, t } = x;
    // Spans repeat weekly: the copy one week back lets Saturday night cover Sunday morning,
    // the copy one week ahead finds next week's opening.
    const all = [-WEEK, 0, WEEK].flatMap((k) => list.map((p) => ({ s: p.s + k, e: p.e + k })));
    const cur = all.find((p) => p.s <= t && t < p.e);
    if (cur) {
      let end = cur.e;
      for (let grew = true; grew && end - t < WEEK;) {
        grew = false;
        for (const p of all) if (p.s <= end && p.e > end) { end = p.e; grew = true; }
      }
      if (end - t >= WEEK) return { state: 'open', detail: 'Open 24 hours' };
      return { state: 'open', detail: 'Closes ' + (end - t > DAY ? NAMES[Math.floor(end / DAY) % 7] + ' ' : '') + clock(end) };
    }
    const next = all.find((p) => p.s > t);
    if (!next) return { state: 'closed' };
    const day = Math.floor(next.s / DAY);
    return { state: 'closed', detail: 'Opens ' + (day === Math.floor(t / DAY) ? '' : NAMES[day % 7] + ' ') + clock(next.s) };
  }

  // Mon..Sun rows: [{day:'Mon', text:'11 AM – 2 PM, 5 – 10 PM' | 'Closed', today:bool}], or null when unknown.
  function weekRows(hours, now) {
    const x = prep(hours, now || new Date());
    if (!x) return null;
    return [1, 2, 3, 4, 5, 6, 0].map((day) => {
      const mine = x.list.filter((p) => p.day === day);
      return { day: NAMES[day], text: mine.length ? mine.map((p) => range(p.s, p.e)).join(', ') : 'Closed', today: day === x.day };
    });
  }

  const api = { status, weekRows };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else globalThis.Hours = api;
})();
