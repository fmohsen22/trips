#!/usr/bin/env node
/* Builds the short trip e-mail for the Vietnam trip from vietnam/trip-data.js: only what matters for the day.
   Usage: node tools/daily-mail.js <YYYY-MM-DD | today> [outDir] [--eve] [--to=a@b.c,d@e.f] [--prefix="[TEST]"]
   Default: the morning briefing for that date. --home / --trip: only before / from the first day in Vietnam. --eve: the evening-before briefing for the NEXT day
   (only produced when the next day starts very early). "today" means today's date in Vietnam.
   With outDir it writes subject.txt, mail.html and mail.txt and prints a short JSON line. With --to it also writes resend.json,
   the ready body for POST https://api.resend.com/emails (sender: the no-reply address below). */
const path = require('path'), fs = require('fs');
global.window = {};
require(path.join(__dirname, '..', 'vietnam', 'trip-data.js'));
const T = window.BOOKED, SITE = 'https://trips-three-theta.vercel.app/vietnam/', FROM = 'Mohsey’s agent <noreply@mosi-app.com>';
const args = process.argv.slice(2), eve = args.includes('--eve'), pos = args.filter(a => !/^--/.test(a));
const opt = k => (args.find(a => a.indexOf('--' + k + '=') === 0) || '').slice(k.length + 3);
let run = pos[0];
if (run === 'today') run = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
if (!/^\d{4}-\d\d-\d\d$/.test(run || '')) { console.error('usage: daily-mail.js <YYYY-MM-DD|today> [outDir] [--eve]'); process.exit(2); }
const addDays = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const long = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const EARLY = ['2027-01-11', '2027-01-15'];           // days that start before the morning mail can help
const date = eve ? addDays(run, 1) : run, day = T.days.find(d => d.date === date);
const done = (out) => { if (pos[1]) { fs.mkdirSync(pos[1], { recursive: true }); for (const f of ['mail.html', 'mail.txt', 'subject.txt', 'resend.json']) fs.rmSync(path.join(pos[1], f), { force: true }); } console.log(JSON.stringify(out)); process.exit(0); };
if (eve && !EARLY.includes(date)) done({ kind: 'none', run, reason: 'no early start tomorrow' });
if (!eve && run > T.days[T.days.length - 1].date) done({ kind: 'over', run, reason: 'the trip is over' });
if (args.includes('--home') && run >= T.days[0].date) done({ kind: 'over', run, reason: 'we have left home; the trip schedule sends the mails now' });
if (args.includes('--trip') && run < T.days[0].date) done({ kind: 'none', run, reason: 'still at home; the home schedule sends the mails' });

const items = T.checklist.flatMap(g => g.items.map(it => Object.assign({ group: g.t }, it)));
const inTrip = date >= T.days[0].date;   // on the road only today's and tomorrow's jobs matter, not the old home list
const open = items.filter(it => !it.done && it.due && (inTrip ? it.due >= date && it.due <= addDays(date, 1) : it.due <= addDays(run, 3)) && (!it.from || it.from <= date)).sort((a, b) => a.due < b.due ? -1 : 1);
const H = [], X = [];
const h2 = t => { H.push(`<h2 style="font-size:15px;margin:16px 0 4px;color:#7a5c00">${esc(t)}</h2>`); X.push('', t.toUpperCase()); };
const p = t => { H.push(`<p style="margin:6px 0">${esc(t)}</p>`); X.push(t); };
const ul = arr => { if (!arr.length) return; H.push('<ul style="margin:6px 0;padding-left:20px">' + arr.map(t => `<li style="margin:4px 0">${t.html || esc(t)}</li>`).join('') + '</ul>'); arr.forEach(t => X.push('- ' + (t.text || t))); };
const rows = arr => { H.push('<table style="border-collapse:collapse;width:100%;margin:6px 0">' + arr.map(r => `<tr${r[2] === 'WE PAY' ? ' style="background:#fdecec"' : ''}><td style="padding:7px 10px 7px 4px;vertical-align:top;white-space:nowrap;font-weight:bold;border-bottom:1px solid #e5e5e5">${esc(r[0])}</td><td style="padding:7px 4px 7px 0;vertical-align:top;border-bottom:1px solid #e5e5e5">${r[2] ? `<span style="font-size:11px;font-weight:bold;letter-spacing:.03em;color:${r[2] === 'WE PAY' ? '#b91c1c' : '#0f766e'}">${esc(r[2].toUpperCase())}</span><br>` : ''}${esc(r[1])}</td></tr>`).join('') + '</table>'); arr.forEach(r => X.push(`${r[0]}  ${r[2] ? '[' + r[2] + '] ' : ''}${r[1]}`)); };
const todo = () => { if (!open.length) return; h2('Still open, most urgent first'); ul(open.slice(0, 6).map(it => it.t)); if (open.length > 6) p(`And ${open.length - 6} more on the Checklist page.`); };
const legs = f => rows(f.filter(l => !l.wait).map(l => [`${l.dep} → ${l.arr}`, `${l.from} → ${l.to} · ${l.air ? l.air + ' ' : ''}${l.no}${l.dur ? ' · ' + l.dur : ''}${l.seats ? ' · seats ' + l.seats : ''}`]));
const form = () => { const it = items.find(i => i.id === 'm-arr'); if (!it || it.done || run < '2026-12-27' || run > it.due) return; h2(run === '2026-12-27' ? 'Today: the Vietnam arrival form' : 'Last chance today: the Vietnam arrival form'); p('Both of us fill it in online, about ten minutes each, then save and print the QR code. The steps are on the Checklist page.'); H.push('<p style="margin:6px 0"><a href="https://prearrival.immigration.gov.vn">Open the official form</a></p>'); X.push('The official form: https://prearrival.immigration.gov.vn'); };
const HELP = () => { X.push(''); p('Emergency: Aurora hotline, day and night, +84 888 04 64 99. Police 113, ambulance 115.'); };

let kind, subject, title, lead, hail = 'Your Majesty,';
if (day) {
  const stop = T.stops.find(s => s.id === day.stop), when = eve ? 'Tomorrow' : 'Today';
  const fixed = day.plan.filter(r => /^\d/.test(r.time || '') && r.k !== 'opt');
  kind = eve ? 'eve' : 'day';
  subject = `${eve ? '🌙 Tomorrow' : '👑 Today'}, ${long(date)} · Day ${day.n}: ${day.title}`;
  title = `${when}: day ${day.n} of ${T.days.length} — ${day.title}`;
  lead = eve ? `tomorrow starts very early, at ${day.plan[0].time}. Please pack this evening and sleep early.`
    : day.n === 6 ? 'today is Princess Softoli’s 33rd birthday. 🎂 Here is what matters today.'
    : `here is what matters ${when.toLowerCase()}, ${long(date)}.`;
  if (day.alert) { h2('Most important'); p(day.alert); }
  if (fixed.length) { h2('Times that must not be missed'); rows(fixed.map(r => [r.time, r.t.split(/(?<=[.:!?])\s/)[0]])); }
  if (day.fly) { h2(day.fly.filter(l => !l.wait).length > 1 ? 'Flights' : 'Flight'); legs(day.fly); }
  if (day.take) { h2(eve ? 'Have ready tonight' : 'Take with us'); ul(day.take); }
  if (day.sleep !== false && day.n < T.days.length) { h2(eve ? 'Tomorrow night' : 'Tonight'); p(`${stop.hotel}${stop.addr ? ', ' + stop.addr : ''}.`); }
  const after = T.days.find(d => d.n === day.n + 1);
  if (!eve && after && EARLY.includes(after.date)) p(`Tomorrow starts very early, at ${after.plan[0].time}: your agent writes again this evening.`);
  todo(); HELP();
} else if (!eve && run < T.days[0].date) {
  const n = Math.round((Date.parse(T.meta.leave) - Date.parse(run)) / 864e5);
  if (n === 0) {
    kind = 'depart'; subject = '👑 Today we fly: 16:30 from Vienna — be at the airport by 14:00'; title = 'Today we fly to Vietnam';
    lead = 'we fly today: Vienna → Istanbul → Ho Chi Minh City. Be at Vienna airport by 14:00.';
    form(); h2('Flights'); legs(T.flights[0].legs);
    h2('Before we lock the door'); ul(['Both passports and the printed e-visa (two copies)', 'Boarding passes saved offline on both phones', 'Suitcases 20 kg at most, cabin bags 8 kg', 'Power banks and medicines in the cabin bag', 'Heating low, windows shut, keys']);
    todo(); HELP();
  } else if (n === 1) {
    kind = 'checkin'; subject = '👑 Tomorrow we fly — online check-in opens today at 16:30'; title = 'Tomorrow we fly';
    lead = 'one job today: online check-in opens at 16:30 in the Turkish Airlines app. Save the boarding passes offline on both phones. Tomorrow: be at the airport by 14:00, the flight leaves at 16:30.';
    form(); todo();
  } else {
    kind = n === 3 ? 'pack' : 'countdown'; subject = n === 3 ? '👑 Three days to go: time to pack' : `👑 ${n} day${n === 1 ? '' : 's'} to go until Vietnam`; title = `${n} days to go`;
    lead = `${n} days to go. We fly on Monday 28 December at 16:30 — be at the airport by 14:00.${n === 3 ? ' Today is packing day: the packing list is on the trip page.' : ''}`;
    todo();
  }
} else done({ kind: 'none', run });

subject = (opt('prefix') ? opt('prefix') + ' ' : '') + subject + ' — from Mohsey’s agent';
const link = SITE + (day ? '#day' + day.n : '');
const sign = 'Mohsey’s agent', auto = 'This is an automatic message. Please do not reply.';
const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1c1917;max-width:560px"><p style="margin:0 0 10px;font-size:16px"><b>${esc(hail)}</b></p><p style="margin:0 0 6px">${esc(lead)}</p>${H.join('')}<p style="margin:16px 0 0">Everything else: <a href="${link}">open the trip page</a>.</p><p style="margin:14px 0 0;color:#555;font-size:13px">With a deep bow,<br>${esc(sign)}</p><p style="margin:10px 0 0;color:#888;font-size:12px">${auto}</p></div>`;
const text = [hail, '', lead, ...X, '', 'Everything else: ' + link, '', 'With a deep bow,', sign, '', auto].join('\n');
const to = opt('to').split(',').map(a => a.trim()).filter(Boolean);
if (pos[1]) { fs.mkdirSync(pos[1], { recursive: true }); fs.writeFileSync(path.join(pos[1], 'mail.html'), html); fs.writeFileSync(path.join(pos[1], 'mail.txt'), text); fs.writeFileSync(path.join(pos[1], 'subject.txt'), subject); if (to.length) fs.writeFileSync(path.join(pos[1], 'resend.json'), JSON.stringify({ from: FROM, to, subject, html, text })); console.log(JSON.stringify({ kind, run, date, subject, htmlBytes: html.length, resend: to.length ? 'resend.json' : null })); }
else console.log(JSON.stringify({ kind, run, date, subject, text, html }));
