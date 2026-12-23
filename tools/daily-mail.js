#!/usr/bin/env node
/* Builds the trip e-mail for the Vietnam trip from vietnam/trip-data.js.
   Usage: node tools/daily-mail.js <YYYY-MM-DD | today> [outDir] [--eve]
   Default: the morning briefing for that date. --home / --trip: only before / from the first day in Vietnam. --eve: the evening-before briefing for the NEXT day
   (only produced when the next day starts very early). "today" means today's date in Vietnam.
   With outDir it writes subject.txt, mail.html and mail.txt and prints a short JSON line. */
const path = require('path'), fs = require('fs');
global.window = {};
require(path.join(__dirname, '..', 'vietnam', 'trip-data.js'));
const T = window.BOOKED, SITE = 'https://trips-three-theta.vercel.app/vietnam/';
const args = process.argv.slice(2), eve = args.includes('--eve'), pos = args.filter(a => !/^--/.test(a));
let run = pos[0];
if (run === 'today') run = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
if (!/^\d{4}-\d\d-\d\d$/.test(run || '')) { console.error('usage: daily-mail.js <YYYY-MM-DD|today> [outDir] [--eve]'); process.exit(2); }
const addDays = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const long = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const KIND = { incl: 'included', free: 'free time', opt: 'WE PAY', move: 'travel', idea: 'our idea' };
const EARLY = ['2027-01-11', '2027-01-15'];           // days that start before the morning mail can help
const date = eve ? addDays(run, 1) : run, day = T.days.find(d => d.date === date);
const done = (out) => { if (pos[1]) { fs.mkdirSync(pos[1], { recursive: true }); for (const f of ['mail.html', 'mail.txt', 'subject.txt']) fs.rmSync(path.join(pos[1], f), { force: true }); } console.log(JSON.stringify(out)); process.exit(0); };
if (eve && !EARLY.includes(date)) done({ kind: 'none', run, reason: 'no early start tomorrow' });
if (!eve && run > T.days[T.days.length - 1].date) done({ kind: 'over', run, reason: 'the trip is over' });
if (args.includes('--home') && run >= T.days[0].date) done({ kind: 'over', run, reason: 'we have left home; the trip schedule sends the mails now' });
if (args.includes('--trip') && run < T.days[0].date) done({ kind: 'none', run, reason: 'still at home; the home schedule sends the mails' });

const items = T.checklist.flatMap(g => g.items.map(it => Object.assign({ group: g.t }, it)));
const inTrip = date >= T.days[0].date;   // on the road only today's and tomorrow's jobs matter, not the old home list
const open = items.filter(it => !it.done && it.due && (inTrip ? it.due >= date && it.due <= addDays(date, 1) : it.due <= addDays(run, 3)) && (!it.from || it.from <= date)).sort((a, b) => a.due < b.due ? -1 : 1);
const H = [], X = [];
const h2 = t => { H.push(`<h2 style="font-size:17px;margin:24px 0 6px;color:#7a5c00;border-bottom:2px solid #e7c96a;padding-bottom:3px">${esc(t)}</h2>`); X.push('', t.toUpperCase()); };
const p = t => { H.push(`<p style="margin:6px 0">${esc(t)}</p>`); X.push(t); };
const ul = arr => { if (!arr.length) return; H.push('<ul style="margin:6px 0;padding-left:20px">' + arr.map(t => `<li style="margin:4px 0">${t.html || esc(t)}</li>`).join('') + '</ul>'); arr.forEach(t => X.push('- ' + (t.text || t))); };
const rows = arr => { H.push('<table style="border-collapse:collapse;width:100%;margin:6px 0">' + arr.map(r => `<tr${r[2] === 'WE PAY' ? ' style="background:#fdecec"' : ''}><td style="padding:7px 10px 7px 4px;vertical-align:top;white-space:nowrap;font-weight:bold;border-bottom:1px solid #e5e5e5">${esc(r[0])}</td><td style="padding:7px 4px 7px 0;vertical-align:top;border-bottom:1px solid #e5e5e5">${r[2] ? `<span style="font-size:11px;font-weight:bold;letter-spacing:.03em;color:${r[2] === 'WE PAY' ? '#b91c1c' : '#0f766e'}">${esc(r[2].toUpperCase())}</span><br>` : ''}${esc(r[1])}</td></tr>`).join('') + '</table>'); arr.forEach(r => X.push(`${r[0]}  ${r[2] ? '[' + r[2] + '] ' : ''}${r[1]}`)); };
const todo = () => { if (!open.length) return; h2('Still open on the royal to-do list'); ul(open.map(it => ({ html: `<b>${esc(it.t)}</b>${it.d ? '<br><span style="color:#555">' + esc(it.d) + '</span>' : ''}`, text: it.t + (it.d ? '\n  ' + it.d : '') }))); p('Already done? Then tick it on the Checklist page and it disappears from the list there.'); };
const legs = f => rows(f.filter(l => !l.wait).map(l => [`${l.dep} → ${l.arr}`, `${l.from} → ${l.to} · ${l.air ? l.air + ' ' : ''}${l.no}${l.dur ? ' · ' + l.dur : ''}${l.seats ? ' · seats ' + l.seats : ''}`]));
const group = name => T.checklist.find(g => g.t.replace(/^\P{L}+/u, '').indexOf(name) === 0);
const listGroup = name => { const g = group(name); if (!g) return; const it = g.items.filter(i => !i.done); if (!it.length) return; h2(g.t.replace(/^\P{L}+/u, '')); ul(it.map(i => ({ html: `<b>${esc(i.t)}</b>${i.d ? '<br><span style="color:#555">' + esc(i.d) + '</span>' : ''}`, text: i.t + (i.d ? '\n  ' + i.d : '') }))); };
const form = () => { const it = items.find(i => i.id === 'm-arr'); if (!it || it.done || !it.how || run < '2026-12-25' || run > it.due) return; h2(run < '2026-12-27' ? 'Coming on Sunday 27 December: the Vietnam arrival form' : run === '2026-12-27' ? 'Today’s royal duty: the Vietnam arrival form' : 'Last chance today: the Vietnam arrival form'); p(run < '2026-12-27' ? 'Nothing to do yet. Your agent sends this again on the day; here is how it will go, so that Your Highnesses are prepared.' : 'It is an online form, about ten minutes each. There is no paper form: only the QR code at the end is printed.'); H.push('<ol style="margin:6px 0;padding-left:22px">' + it.how.map(t => `<li style="margin:5px 0">${esc(t)}</li>`).join('') + '</ol>'); it.how.forEach((t, i) => X.push(`${i + 1}. ${t}`)); H.push('<p style="margin:6px 0"><a href="https://prearrival.immigration.gov.vn">Open the official form: prearrival.immigration.gov.vn</a></p>'); X.push('The official form: https://prearrival.immigration.gov.vn'); p('Your agent took the list of questions from travel guides, not from the government itself, so a field may look a little different. If the form asks something unexpected, follow the form.'); };
const guide = name => { const g = T.flightGuide.find(q => q.t.indexOf(name) === 0); if (!g) return; h2(g.t); ul(g.items); };
const SCAM = { hcmc: 'Saigon', hue: 'Hue', hoian: 'Hoi An', beach: 'Hoi An', hanoi: 'Hanoi', halong: 'Ha Long Bay' };
const HELP = () => { h2('If anything goes wrong'); p('Aurora hotline, day and night: +84 888 04 64 99. Voyage Privé emergency number: +84 97 900 13 55. Police 113, ambulance 115. The personal numbers of Ms Thu Ha and the guides are on page 1 of the final papers.'); };

let kind, subject, title, lead, hail = 'Good morning, Your Highnesses — Princess Softoli and Prince Mohsey,';
if (day) {
  const stop = T.stops.find(s => s.id === day.stop), when = eve ? 'Tomorrow' : 'Today';
  const fixed = day.plan.filter(r => /^\d/.test(r.time || '') && r.k !== 'opt');
  const first = day.plan[0];
  kind = eve ? 'eve' : 'day';
  subject = `${eve ? '🌙 Tomorrow' : '👑 Today'}, ${long(date)} · Day ${day.n}: ${day.title}`;
  title = `${when}: day ${day.n} of ${T.days.length} — ${day.title}`;
  if (eve) hail = 'Good evening, Your Highnesses — Princess Softoli and Prince Mohsey,';
  lead = eve ? `Tomorrow begins very early, so your agent reports tonight. The day starts at ${first.time}. Please pack this evening and sleep early.`
    : day.n === 6 ? 'Happy birthday, Your Highness Princess Softoli! 🎂 The whole kingdom celebrates your 33rd birthday today. Here is the programme for your royal day.'
    : `your humble agent reports for ${long(date)}. Here is everything Your Highnesses need for the day, in order.`;
  if (day.alert) { h2('Most important'); p(day.alert); }
  if (fixed.length) { h2('The times that must not be missed'); rows(fixed.map(r => [r.time, r.t.split(/(?<=[.:!?])\s/)[0]])); }
  if (day.fly) { h2(day.fly.filter(l => !l.wait).length > 1 ? `${when}’s flights` : `${when}’s flight`); legs(day.fly); if (day.flyInfo) ul(day.flyInfo.map(r => ({ html: `<b>${esc(r[0])}:</b> ${esc(r[1])}`, text: r[0] + ': ' + r[1] }))); }
  h2('The day, hour by hour'); rows(day.plan.map(r => [r.time || '', r.t.replace(/See the box above\./, 'The steps to book it are below.').replace(/is in the box above\./, 'is described below.'), KIND[r.k]]));
  p('A plain time is fixed by the tour or a booking. ≈ means about — it is our estimate. Red rows are not included: we pay those ourselves.');
  if (day.take) { h2(eve ? 'Have ready tonight' : 'Before Your Highnesses leave the room'); ul(day.take); }
  if (day.meals) { h2('Meals'); ul(day.meals.map(m => m.t.replace(/on our own/, 'we pay'))); }
  const wx = (day.wx || []).map(k => T.climate[k]).filter(Boolean);
  if (wx.length) { h2('Weather and what to wear'); wx.forEach(c => p(`${c.name}: usually ${c.hi} °C by day and ${c.lo} °C at night, ${c.sky}; ${c.rain}. ${c.wear}`)); p('The live forecast is on the trip page, at the top of the day.'); }
  if (day.book) { h2(day.book.t.replace(/^\P{L}+/u, '')); ul(day.book.steps); }
  if (day.tips && day.tips.length) { h2('Your agent’s advice for the day'); ul(day.tips.map(t => ({ html: `<b>${esc(t.h)}:</b> ${esc(t.t)}`, text: t.h + ': ' + t.t }))); }
  const sc = T.scams.cities.find(c => c.place === SCAM[day.stop]);
  if (sc && day.n < 18) { h2('Please be careful with'); p(`${sc.place}: ${sc.d}`); ul(T.scams.golden.slice(0, 3)); }
  if (day.sleep !== false && day.n < 18) { h2(eve ? 'Tomorrow night’s palace' : 'Tonight’s palace'); p(`${stop.hotel}${stop.addr ? ', ' + stop.addr : ''}.`); if (stop.hotelNote) p(stop.hotelNote.replace(/^[\s·]+/, '')); }
  const after = T.days.find(d => d.n === day.n + 1);
  if (after) { h2(eve ? 'The day after' : 'A look at tomorrow'); p(`${long(after.date)}: ${after.title}. The day starts at ${after.plan[0].time}${after.fly ? ', and it is a flying day' : ''}.`); if (!eve && EARLY.includes(after.date)) p('Tomorrow starts very early: your agent writes again this evening with everything for the morning.'); }
  todo(); HELP();
} else if (!eve && run < T.days[0].date) {
  const n = Math.round((Date.parse(T.meta.leave) - Date.parse(run)) / 864e5);
  if (n === 0) {
    kind = 'depart'; subject = '👑 Today we fly: 16:30 from Vienna — be at the airport by 14:00'; title = 'Today we fly to Vietnam';
    lead = 'the royal journey begins today. Vienna → Istanbul → Ho Chi Minh City with Turkish Airlines. Please be at Vienna airport by 14:00.';
    form(); h2('The flights'); legs(T.flights[0].legs); ul(T.flights[0].notes);
    h2('Before Your Highnesses lock the door'); ul(['Both passports and Mohsey’s printed e-visa (two copies: one with the passport, one in the suitcase)', 'Boarding passes saved offline on both phones', 'Suitcases 20 kg at most, cabin bags 8 kg; liquids over 100 ml in the suitcase', 'Power banks, medicines, chargers, a change of clothes and a jumper in the cabin bag', 'eSIM installed (it is switched on only after landing), Grab set up on both phones', 'Bank cards and some euros; the arrival-card QR code as a screenshot', 'Heating low, windows shut, bins out, fridge emptied, keys']);
    ['Vienna airport', 'Istanbul', 'Arriving in Ho Chi Minh City'].forEach(guide); todo(); HELP();
  } else if (n === 1) {
    kind = 'checkin'; subject = '👑 Tomorrow we fly — online check-in opens today at 16:30'; title = 'Tomorrow we fly';
    lead = 'one more sleep. Today there is one fixed job: online check-in opens at 16:30. Tomorrow we leave Vienna at 16:30 and should be at the airport by 14:00.';
    form(); h2('Today at 16:30: online check-in'); p('In the Turkish Airlines app. Pick seats together for Vienna–Istanbul and save the boarding passes offline on both phones.');
    h2('Tomorrow’s flights'); legs(T.flights[0].legs);
    ['In the days before', 'Bags'].forEach(guide); todo(); listGroup('Before leaving home'); HELP();
  } else if (n === 3) {
    kind = 'pack'; subject = '👑 Three days to go: time to pack and finish the list'; title = 'Three days to go — packing day';
    lead = 'we fly on Monday 28 December at 16:30. Today is the day to start packing and to close the open jobs. Your agent has put everything in one list.';
    form(); todo(); ['Documents to carry', 'Phone and apps', 'Money', 'Clothes', 'Beach, boat and sun', 'Small pharmacy', 'Packing and luggage', 'Before leaving home'].forEach(listGroup); guide('Bags'); HELP();
  } else {
    kind = 'countdown'; subject = `👑 ${n} days to go until Vietnam`; title = `${n} days to go`;
    lead = `we fly on Monday 28 December at 16:30 — ${n} days from now. Here is what is still open.`;
    form(); todo(); listGroup('Packing and luggage'); listGroup('Before leaving home'); HELP();
  }
} else done({ kind: 'none', run });

subject += ' — from Mohsey’s agent';
const link = SITE + (day ? '#day' + day.n : '');
const sign = 'Your devoted royal travel agent — Mohsey’s agent (Claude). This e-mail is sent automatically from the trip page.';
const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1c1917;max-width:640px"><p style="margin:0;color:#7a5c00;font-weight:bold;font-size:12px;letter-spacing:.06em">👑 THE ROYAL JOURNEY TO VIETNAM · FROM MOHSEY’S AGENT</p><h1 style="font-size:22px;margin:6px 0 8px">${esc(title)}</h1><p style="margin:0 0 4px;font-size:16px"><b>${esc(hail)}</b></p><p style="margin:0 0 6px;font-size:16px">${esc(lead)}</p>${H.join('')}<p style="margin:26px 0 0;padding-top:10px;border-top:1px solid #ddd;color:#555;font-size:13px">With a deep bow,<br><b>${esc(sign)}</b><br>Everything, with maps, links and the checklist: <a href="${link}">open the trip page</a>.</p></div>`;
const text = [title, '', hail, lead, ...X, '', 'With a deep bow,', sign, 'Everything, with maps and links: ' + link].join('\n');
if (pos[1]) { fs.mkdirSync(pos[1], { recursive: true }); fs.writeFileSync(path.join(pos[1], 'mail.html'), html); fs.writeFileSync(path.join(pos[1], 'mail.txt'), text); fs.writeFileSync(path.join(pos[1], 'subject.txt'), subject); console.log(JSON.stringify({ kind, run, date, subject, htmlBytes: html.length })); }
else console.log(JSON.stringify({ kind, run, date, subject, text, html }));
