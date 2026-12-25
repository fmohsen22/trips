#!/usr/bin/env node
/* Builds the one short, personal trip e-mail a day for the Vietnam trip from vietnam/trip-data.js: today only (before a flying day also tonight's jobs).
   On 24 December it is a Christmas card with the picture tools/christmas.jpg.
   Usage: node tools/daily-mail.js <YYYY-MM-DD | today> [outDir] --who=mohsey|sophie [--to=a@b.c] [--home | --trip] [--welcome] [--news="..."] [--prefix="[TEST]"]
   Without --to the address comes from the environment variable TRIP_MAIL_MOHSEY or TRIP_MAIL_SOPHIE.
   --home / --trip: only before / from the first day in Vietnam. --welcome: the one-time invitation instead of the daily mail.
   --birthday-link: a web address for the birthday greeting, shown only to Sophie on 3 January.
   --news: one plain sentence about what changed on the trip page. "today" means today's date in Vietnam.
   The live forecast comes from api.open-meteo.com; without it the usual values for the season are used.
   Sophie's copy never mentions her birthday present. With outDir it writes subject.txt, mail.html and mail.txt and prints a short
   JSON line; with --to also resend.json, the ready body for POST https://api.resend.com/emails. */
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
global.window = {};
require(path.join(__dirname, '..', 'vietnam', 'trip-data.js'));
const T = window.BOOKED, SITE = 'https://trips-three-theta.vercel.app/vietnam/', FROM = 'Mohsey’s agent <noreply@mosi-app.com>';
const args = process.argv.slice(2), welcome = args.includes('--welcome'), pos = args.filter(a => !/^--/.test(a));
const opt = k => (args.find(a => a.indexOf('--' + k + '=') === 0) || '').slice(k.length + 3);
const who = opt('who') || 'mohsey', NAME = { mohsey: 'Prince Mohsey', sophie: 'Princess Softoli' }[who];
if (!NAME) { console.error('--who must be mohsey or sophie'); process.exit(2); }
const mine = t => who === 'mohsey' ? !/^Sophie:/.test(t) : !/^Mohsey:|\bpresent\b|\bgift\b|surprise|hidden/i.test(t);   // her present stays a secret
let run = pos[0];
if (run === 'today') run = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
if (!/^\d{4}-\d\d-\d\d$/.test(run || '')) { console.error('usage: daily-mail.js <YYYY-MM-DD|today> [outDir] --who=mohsey|sophie'); process.exit(2); }
const addDays = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const long = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const date = run, day = T.days.find(d => d.date === date);
const done = (out) => { if (pos[1]) { fs.mkdirSync(pos[1], { recursive: true }); for (const f of ['mail.html', 'mail.txt', 'subject.txt', 'resend.json']) fs.rmSync(path.join(pos[1], f), { force: true }); } console.log(JSON.stringify(out)); process.exit(0); };
if (run > T.days[T.days.length - 1].date) done({ kind: 'over', run, reason: 'the trip is over' });
if (args.includes('--home') && run >= T.days[0].date) done({ kind: 'over', run, reason: 'we have left home; the trip schedule sends the mails now' });
if (args.includes('--trip') && run < T.days[0].date) done({ kind: 'none', run, reason: 'still at home; the home schedule sends the mails' });

// What Mohsey and Sophie have ticked on the Checklist page (shared through the site's /api/state). Without it: only what the data file marks as done.
let ticks = null;
try { const j = JSON.parse(execFileSync('curl', ['-sSf', '-m', '20', SITE.replace(/vietnam\/$/, 'api/state?trip=vietnam-booked')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); if (j && j.data && j.data.todo) ticks = JSON.parse(j.data.todo); } catch (e) { ticks = null; }
const items = T.checklist.flatMap(g => g.items.map(it => Object.assign({ group: g.t }, it, ticks && (it.id in ticks) ? { done: !!ticks[it.id] } : {})));
const inTrip = date >= T.days[0].date;   // on the road only today's and tomorrow's jobs matter, not the old home list
const open = items.filter(it => mine(it.t) && it.id !== 'm-arr' && !it.done && it.due && (inTrip ? it.due >= date && it.due <= addDays(date, 1) : it.due <= addDays(run, 3)) && (!it.from || it.from <= date)).sort((a, b) => a.due < b.due ? -1 : 1);
const H = [], X = [];
const h2 = t => { H.push(`<h2 style="font-size:15px;margin:16px 0 4px;color:#7a5c00">${esc(t)}</h2>`); X.push('', t.toUpperCase()); };
const p = t => { H.push(`<p style="margin:6px 0">${esc(t)}</p>`); X.push(t); };
const ul = arr => { if (!arr.length) return; H.push('<ul style="margin:6px 0;padding-left:20px">' + arr.map(t => `<li style="margin:4px 0">${t.html || esc(t)}</li>`).join('') + '</ul>'); arr.forEach(t => X.push('- ' + (t.text || t))); };
const rows = arr => { H.push('<table style="border-collapse:collapse;width:100%;margin:6px 0">' + arr.map(r => `<tr${r[2] === 'WE PAY' ? ' style="background:#fdecec"' : ''}><td style="padding:7px 10px 7px 4px;vertical-align:top;white-space:nowrap;font-weight:bold;border-bottom:1px solid #e5e5e5">${esc(r[0])}</td><td style="padding:7px 4px 7px 0;vertical-align:top;border-bottom:1px solid #e5e5e5">${r[2] ? `<span style="font-size:11px;font-weight:bold;letter-spacing:.03em;color:${r[2] === 'WE PAY' ? '#b91c1c' : '#0f766e'}">${esc(r[2].toUpperCase())}</span><br>` : ''}${esc(r[1])}</td></tr>`).join('') + '</table>'); arr.forEach(r => X.push(`${r[0]}  ${r[2] ? '[' + r[2] + '] ' : ''}${r[1]}`)); };
const todo = (max = 4) => { if (!open.length) return; h2('Still open'); ul(open.slice(0, max).map(it => it.t)); if (open.length > max) p(`And ${open.length - max} more on the Checklist page.`); };
const legs = f => rows(f.filter(l => !l.wait).map(l => [`${l.dep} → ${l.arr}`, `${l.from} → ${l.to} · ${l.air ? l.air + ' ' : ''}${l.no}${l.dur ? ' · ' + l.dur : ''}${l.seats ? ' · seats ' + l.seats : ''}`]));
const WMO = c => c === 0 ? 'clear sky' : c <= 2 ? 'partly cloudy' : c === 3 ? 'overcast' : c <= 48 ? 'fog' : c <= 57 ? 'drizzle' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'rain showers' : c <= 86 ? 'snow showers' : 'thunderstorms';
const cap = t => t[0].toUpperCase() + t.slice(1), cache = {}; let live = false;
const forecast = (k, iso) => {
  const c = T.climate[k];
  if (!(k in cache)) try { cache[k] = JSON.parse(execFileSync('curl', ['-sSf', '-m', '20', `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })).daily; } catch (e) { cache[k] = null; }
  const j = cache[k], i = j ? j.time.indexOf(iso) : -1;
  if (i < 0 || j.temperature_2m_max[i] == null) return { hi: c.hi, lo: c.lo, wet: /every second day/.test(c.rain), text: `${cap(c.name)}: usually ${c.hi} °C by day, ${c.lo} °C at night, ${c.sky}; ${c.rain}.` };
  live = true;
  const hi = Math.round(j.temperature_2m_max[i]), lo = Math.round(j.temperature_2m_min[i]), code = j.weather_code[i], rain = (j.precipitation_probability_max || [])[i];
  return { hi, lo, code, rain, text: `${cap(c.name)}: ${hi} °C by day, ${lo} °C at night, ${WMO(code)}${rain != null ? `, ${rain} % chance of rain` : ''}.` };
};
const advice = w => {
  const out = [], wet = w.wet || w.rain >= 50 || w.code >= 51;
  if (w.code >= 95) out.push('Thunderstorms are possible: stay near shelter, and keep off the water and open hills.');
  if (wet) out.push('Rain jacket or umbrella, and shoes with grip.');
  if (w.hi >= 29) out.push('Hat, sunscreen and water. For a long walk or a run, go before 9:00 or after 17:00.');
  else if (w.hi >= 18) out.push(wet ? 'Pleasant for walking or running between the showers.' : 'Good weather for a walk or a run at any time.');
  if (w.lo <= 12) out.push('Warm jacket and closed shoes.'); else if (w.lo <= 19) out.push('A jumper for the evening.');
  return out;
};
const weather = d => { h2('Weather'); (d.wx || []).forEach(k => { const w = forecast(k, d.date); p([w.text, ...advice(w)].join(' ')); }); };
const news = () => { if (opt('news')) { h2('New on the trip page'); p(opt('news')); } };
const form = () => {
  const it = items.find(i => i.id === 'm-arr'); if (!it || it.done || (run !== it.from && run !== '2026-12-27')) return;
  const best = '2026-12-27', st = T.stops[0], last = T.flights[0].legs.filter(l => !l.wait).pop();
  h2(run < best ? 'Prepared for Sunday: the Vietnam arrival form' : 'Today: the Vietnam arrival form');
  p(run < best ? 'Please fill it in on Sunday 27 December, not earlier: the form only offers our arrival date from then. These are your answers.' : 'About ten minutes online, one form for each of us. At the top choose 29/12/2026 as the arrival date; the form offers it from today.');
  rows([['Visa', who === 'mohsey' ? 'E-visa: enter the number from the e-visa PDF.' : 'Visa exemption (British passport, 45 days).'], ['Arrival', `${long(T.days[0].date)} 2026, flight ${last.no}, ${last.to}, Tan Son Nhat airport`], ['Address', `${st.hotel.replace(/ \d★/, '')}, ${st.addr}, Ho Chi Minh City`], ['Purpose', 'Tourism'], ['Leaving', `${long(T.days[T.days.length - 1].date)} 2027`], ['From you', 'Name exactly as in the passport, date of birth, passport number, e-mail and phone']]);
  p('A code comes by e-mail; after it the QR code appears. Save it as a screenshot and print one copy. The form is free.');
  H.push('<p style="margin:6px 0"><a href="https://prearrival.immigration.gov.vn">Open the official form</a></p>'); X.push('Official form: https://prearrival.immigration.gov.vn');
};
const packing = () => {
  h2('Last packing check');
  ul([who === 'mohsey' ? 'Passport, printed e-visa (two copies), e-ticket, final papers' : 'Passports (British and Irish), e-ticket, final papers', 'Bank cards in different bags, some euros, insurance number', 'Medicines, power bank, chargers, plug adapter: in the cabin bag', 'Light clothes, one outfit covering shoulders and knees, swimwear', 'Warm jacket, jumper, rain jacket, closed shoes', 'Sunscreen, mosquito repellent, hat', 'Suitcase 20 kg at most, cabin bag 8 kg']);
};
const HELP = () => { X.push(''); p('Emergency: Aurora hotline, day and night, +84 888 04 64 99. Police 113, ambulance 115.'); };

let kind, subject, lead; const hail = `${welcome ? '' : 'Good morning, '}Your Majesty ${NAME},`;
const left = Math.round((Date.parse(T.meta.leave) - Date.parse(run)) / 864e5);
const tonight = d => {   // only before a flying day: what has to be done today
  h2('Tonight'); p(`Passports ready, suitcases packed and under 20 kg. We start at ${d.plan[0].time.toLowerCase()} tomorrow.`);
  if (d.alert) p(d.alert.replace(/today is a Monday/, 'tomorrow is a Monday'));
};
const short = r => /airport/.test(r[0]) ? r[1] : r[1].split(/(?<=[.!?])\s/).slice(0, /Check-in/.test(r[0]) ? 2 : 1).join(' ');
const hotel = d => {
  if (d.sleep === false || d.n >= T.days.length) return; const st = T.stops.find(x => x.id === d.stop); if (!st || !st.hotel) return;
  h2('Hotel tonight'); p(`${st.hotel}${st.addr ? ', ' + st.addr : ''}.`);
};
let picture = false;
if (welcome) {
  if (left < 1) done({ kind: 'none', run, reason: 'the invitation is only for before the trip' });
  kind = 'welcome'; subject = `👑 A royal invitation: Vietnam in ${left} days`;
  lead = `the royal journey to Vietnam begins in ${left} day${left === 1 ? '' : 's'}, on Monday 28 December at 16:30 from Vienna.`;
  p('It has started: I am Mohsey’s agent, made by Prince Mohsey to help you both during this trip.');
  p('Every morning you receive one short e-mail with what matters that day.');
} else if (run === '2026-12-24') {
  kind = 'christmas'; subject = `🎄 Merry Christmas! ${left} days to go until Vietnam`; picture = true;
  lead = `Merry Christmas! In ${left} days we fly to Vietnam, and we will welcome the new year there together.`;
} else if (day) {
  kind = 'day'; subject = `👑 Today, ${long(date)}: ${day.title}`;
  lead = day.n !== 6 ? `today is ${long(date)}: ${day.title}.`
    : who === 'sophie' ? 'happy birthday! 🎂 The whole kingdom celebrates you today. We travel from Hue over the Hai Van Pass to Hoi An.'
    : 'today is Princess Softoli’s birthday. 🎂 We travel from Hue over the Hai Van Pass to Hoi An.';
  if (day.n === 6 && who === 'sophie' && /^https:\/\//.test(opt('birthday-link'))) { H.push(`<p style="margin:10px 0"><a href="${esc(opt('birthday-link'))}"><b>🎁 Open your birthday greeting</b></a></p>`); X.push('Your birthday greeting: ' + opt('birthday-link')); }
  if (day.date === '2027-01-01') p('Happy New Year! 🎆');
  if (day.alert) p(day.alert);
  const fixed = day.plan.filter(r => /^\d/.test(r.time || '') && r.k !== 'opt' && !(day.fly && /flight|^Land in/i.test(r.t.split(/(?<=[.:!?])\s/)[0])));
  if (fixed.length) { h2('Fixed times'); rows(fixed.map(r => [r.time, r.t.split(/(?<=[.:!?])\s/)[0].replace(/:$/, '.')])); }
  if (day.fly) { h2(day.fly.filter(l => !l.wait).length > 1 ? 'Flight tickets' : 'Flight ticket'); legs(day.fly); ul((day.flyInfo || []).filter(r => /To the airport|Check-in|Suitcase|Cabin bag/.test(r[0])).map(r => ({ html: `<b>${esc(r[0])}:</b> ${esc(short(r))}`, text: r[0] + ': ' + short(r) }))); }
  weather(day);
  if (day.take) { h2('Take with you'); ul(day.take.filter(mine)); }
  if (day.friend) { h2('A friend recommends'); ul(day.friend); }
  hotel(day); todo(); news();
  const next = T.days.find(d => d.n === day.n + 1); if (next && next.fly) tonight(next);
  HELP();
} else if (left === 0) {
  kind = 'depart'; subject = '👑 Today we fly: be at the airport by 14:00';
  lead = 'today we fly to Vietnam. Please be at Vienna airport by 14:00.';
  h2('Flights'); legs(T.flights[0].legs);
  h2('Before we lock the door'); ul([who === 'mohsey' ? 'Passport and the printed e-visa (two copies)' : 'Passports, British and Irish', 'Boarding passes and the arrival QR code saved offline on the phone', 'Suitcase 20 kg at most (it goes straight through to Saigon), cabin bag 8 kg', 'Power bank, medicines and a jumper in the cabin bag', 'Heating low, windows shut, keys']);
  news(); HELP();
} else if (left === 1) {
  kind = 'checkin'; subject = '👑 Tomorrow we fly: check-in, arrival form, last packing check';
  lead = 'tomorrow we fly: be at Vienna airport by 14:00, the flight leaves at 16:30. Today at 16:30 online check-in opens in the Turkish Airlines app.';
  form(); packing(); news();
} else if (left > 1) {
  kind = 'countdown'; subject = `👑 ${left} days to go until Vietnam`;
  lead = `${run === '2026-12-25' ? 'Merry Christmas! ' : ''}${left} days to go. We fly on Monday 28 December at 16:30.${left === 3 ? ' Today is a good day to start packing.' : left === 2 ? ' Tomorrow: online check-in, the arrival form and the last packing check.' : ''}`;
  form(); todo(); news();
} else done({ kind: 'none', run });

subject = (opt('prefix') ? opt('prefix') + ' ' : '') + subject;
const link = SITE + (day ? '#day' + day.n : '');
const sign = 'Your devoted royal travel agent', auto = 'This is an automatic message. Please do not reply.';
const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1c1917;max-width:560px"><p style="margin:0 0 10px;font-size:16px"><b>${esc(hail)}</b></p><p style="margin:0 0 6px">${esc(lead)}</p>${picture ? '<p style="margin:12px 0"><img src="cid:christmas" alt="Merry Christmas" width="560" style="width:100%;max-width:560px;border-radius:10px;display:block"></p>' : ''}${H.join('')}<p style="margin:16px 0 0">Everything else: <a href="${link}">open the trip page</a>.</p><p style="margin:14px 0 0;color:#555;font-size:13px">With a deep bow,<br>${esc(sign)}</p><p style="margin:10px 0 0;color:#888;font-size:12px">${auto}</p></div>`;
const text = [hail, '', lead, ...X, '', 'Everything else: ' + link, '', 'With a deep bow,', sign, '', auto].join('\n');
const to = (opt('to') || process.env['TRIP_MAIL_' + who.toUpperCase()] || '').split(',').map(a => a.trim()).filter(Boolean);
if (pos[1]) { fs.mkdirSync(pos[1], { recursive: true }); fs.writeFileSync(path.join(pos[1], 'mail.html'), html); fs.writeFileSync(path.join(pos[1], 'mail.txt'), text); fs.writeFileSync(path.join(pos[1], 'subject.txt'), subject); if (to.length) fs.writeFileSync(path.join(pos[1], 'resend.json'), JSON.stringify(Object.assign({ from: FROM, to, subject, html, text }, picture ? { attachments: [{ filename: 'christmas.jpg', content_type: 'image/jpeg', content_id: 'christmas', content: fs.readFileSync(path.join(__dirname, 'christmas.jpg')).toString('base64') }] } : {}))); console.log(JSON.stringify({ kind, who, run, date, subject, weather: live ? 'live' : 'usual values', checklist: ticks ? 'ticks read from the trip page' : 'ticks not available', htmlBytes: html.length, resend: to.length ? 'resend.json' : null })); }
else console.log(JSON.stringify({ kind, run, date, subject, text, html }));
