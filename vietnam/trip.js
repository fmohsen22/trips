/* Sophie & Mohsey in Vietnam — booked trip: itinerary + checklist. Content lives in trip-data.js. */
(function () {
  'use strict';
  const T = window.BOOKED;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PRINT = new URLSearchParams(location.search).has('print');
  const PFX = 'vt.';
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(PFX + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); if (k === 'todo') { localStorage.setItem(PFX + 'ts', String(Date.now())); schedulePush(); } } catch (e) { } }
  };

  /* ---------- shared ticks (both of us see the same checklist) ---------- */
  const API = '/api/state?trip=vietnam-booked';
  let syncOn = false, pushT = null;
  const localTs = () => { try { return +localStorage.getItem(PFX + 'ts') || 0; } catch (e) { return 0; } };
  const syncStatus = (t, c) => { const el = $('#sync'); if (el) { el.textContent = t; el.className = 'sync ' + c; } };
  function schedulePush() { if (!syncOn) return; clearTimeout(pushT); syncStatus('☁ saving…', 'busy'); pushT = setTimeout(push, 800); }
  async function push() {
    pushT = null;
    try { const r = await fetch(API, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ts: localTs(), data: { todo: localStorage.getItem(PFX + 'todo') || '{}' } }) }); if (!r.ok) throw 0; syncStatus('☁ Shared · saved for both of us', 'on'); }
    catch (e) { syncStatus('⚠ Could not save online — kept on this device', 'off'); }
  }
  async function pull() {
    if (location.protocol === 'file:' || PRINT) return;
    try {
      const r = await fetch(API, { cache: 'no-store' }); if (!r.ok) throw 0; const j = await r.json(); syncOn = true;
      if (j && typeof j.ts === 'number' && j.data && typeof j.data.todo === 'string' && j.ts > localTs()) {
        if (pushT) return;
        localStorage.setItem(PFX + 'todo', j.data.todo); localStorage.setItem(PFX + 'ts', String(j.ts)); todo = ls.get('todo', {}); if (tab === 'checklist') renderChecklist(); else updateProgress();
      } else if (localTs() && (!j || localTs() > j.ts)) push();
      syncStatus('☁ Shared · both of us see the same ticks', 'on');
    } catch (e) { syncOn = false; syncStatus('💾 Saved on this device only', 'off'); }
  }

  /* ---------- helpers ---------- */
  const iso = d => d.toISOString().slice(0, 10);
  const QD = new URLSearchParams(location.search).get('date');
  const today = /^\d{4}-\d\d-\d\d$/.test(QD || '') ? QD : iso(new Date(Date.now() - new Date().getTimezoneOffset() * 6e4));
  const fmt = (s, o) => new Date(s + 'T00:00:00Z').toLocaleDateString('en-GB', Object.assign({ timeZone: 'UTC' }, o));
  const dayLong = s => fmt(s, { weekday: 'long', day: 'numeric', month: 'long' });
  const dayShort = s => fmt(s, { day: 'numeric', month: 'short' });
  const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const srcs = a => (a && a.length) ? `<span class="srcs">Source: ${a.map(x => `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a>`).join(' · ')}</span>` : '';
  const photo = (p, cls = '') => p && p.src ? `<figure class="ph ${cls}"><img loading="lazy" src="${esc(p.src)}" alt="${esc(p.alt || '')}" onerror="var f=this.closest('figure'),h=f.closest('.stop-head');if(h)h.classList.add('nophoto');f.remove()">${p.credit ? `<figcaption>${p.page ? `<a href="${esc(p.page)}" target="_blank" rel="noopener">` : ''}Photo: ${esc(p.credit)}${p.page ? '</a>' : ''}</figcaption>` : ''}</figure>` : '';
  const embed = q => 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&z=15&output=embed';
  const imgs = q => 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(q);
  const hotelLinks = s => `<a href="${esc(maps(s.hotelQuery || s.hotel))}" target="_blank" rel="noopener">Map ↗</a> · <a href="${esc(s.site || 'https://www.google.com/search?q=' + encodeURIComponent((s.hotelQuery || s.hotel) + ' official website'))}" target="_blank" rel="noopener">${s.site ? 'Hotel website ↗' : 'Find the hotel website ↗'}</a> · <a href="${esc(s.photos || imgs(s.hotelQuery || s.hotel))}" target="_blank" rel="noopener">Hotel photos ↗</a>`;
  const mapBox = (s, open) => PRINT ? '' : open ? `<iframe class="map" loading="lazy" title="Map: ${esc(s.hotel)}" src="${esc(embed(s.hotelQuery || s.hotel))}"></iframe>` : `<details class="mapd" data-map="${esc(embed(s.hotelQuery || s.hotel))}"><summary>🗺 Show the hotel on a map</summary></details>`;
  const wxBox = d => { const list = (d.wx || []).map(k => [k, T.climate[k]]).filter(x => x[1]); if (!list.length) return '';
    return `<div class="wx">${list.map(([k, c]) => `<p>🌤 <b>${list.length > 1 ? esc(c.name) + ': ' : 'Expected: '}${c.hi} °C by day, ${c.lo} °C at night</b> · ${esc(c.sky)} · ${esc(c.rain)}.${PRINT ? '' : ` <span class="live" data-wx="${k}|${d.date}"></span>`}<br>👕 ${esc(c.wear)}</p>`).join('')}</div>`; };
  const WMO = c => c === 0 ? 'clear sky' : c <= 2 ? 'partly cloudy' : c === 3 ? 'overcast' : c <= 48 ? 'fog' : c <= 57 ? 'drizzle' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'rain showers' : c <= 86 ? 'snow showers' : 'thunderstorms';
  async function liveWx() {
    const spans = $$('.live[data-wx]'); if (!spans.length) return;
    const now = new Date(), t0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const need = {};
    spans.forEach(sp => { const [k, date] = sp.dataset.wx.split('|'); const diff = Math.round((Date.parse(date) - t0) / 864e5);
      if (diff >= 0 && diff <= 15) (need[k] = need[k] || []).push(sp);
      else if (diff > 15) { const from = new Date(Date.parse(date) - 15 * 864e5); sp.textContent = 'The real forecast appears here from ' + from.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }) + '.'; } });
    for (const k of Object.keys(need)) { const c = T.climate[k], key = 'vt.wx.' + k + '.' + t0;
      try {
        let j = null; try { j = JSON.parse(sessionStorage.getItem(key)); } catch (e) {}
        if (!j) { const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16`); if (!r.ok) continue; j = (await r.json()).daily; try { sessionStorage.setItem(key, JSON.stringify(j)); } catch (e) {} }
        need[k].forEach(sp => { const i = j.time.indexOf(sp.dataset.wx.split('|')[1]); if (i < 0 || j.temperature_2m_max[i] == null) return;
          const pr = j.precipitation_probability_max && j.precipitation_probability_max[i];
          sp.innerHTML = `<b class="livef">Forecast now: ${Math.round(j.temperature_2m_max[i])} °C by day, ${Math.round(j.temperature_2m_min[i])} °C at night, ${WMO(j.weather_code[i])}${pr != null ? ', ' + pr + ' % chance of rain' : ''}.</b>`; });
      } catch (e) { /* no forecast: the usual values stay */ }
    }
  }
  const TYPE = { incl: ['good', 'included'], free: ['info', 'free time'], opt: ['bad', '💶 not included · we pay'], move: ['info', 'travel'], idea: ['info', 'our idea'] };
  const venue = id => { for (const s of T.stops) { const v = (s.venues || []).find(x => x.id === id); if (v) return Object.assign({ city: s.city }, v); } return null; };
  const vLink = v => v.url || maps(v.name + ' ' + (v.city || ''));

  /* ---------- itinerary ---------- */
  function flightCard(f) {
    return `<div class="card flight"><div class="tip-top"><span class="pill accent">${esc(f.label)}</span><span class="status good">✓ booked</span></div>
      <h3>${esc(f.title)}</h3><p class="muted small">${esc(f.sub)}</p>
      <ol class="legs">${f.legs.map(l => l.wait ? `<li class="wait">⏳ ${esc(l.wait)}</li>` : `<li><span class="lt"><b>${esc(l.dep)}</b><small>${esc(l.from)}</small></span><span class="lm"><i></i><small>${esc(l.no)} · ${esc(l.dur)}${l.seats ? ' · seats ' + esc(l.seats) : ''}</small></span><span class="lt r"><b>${esc(l.arr)}</b><small>${esc(l.to)}</small></span></li>`).join('')}</ol>
      <ul class="pros">${f.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>`;
  }
  function venueCard(v, city) {
    return `<div class="card venue"><div class="tip-top"><span class="pill">${esc(v.kind)}</span><span class="muted small">${esc(v.price || '')}</span></div>
      <h3>${esc(v.name)}</h3><p class="muted small">${esc(v.where || '')}${v.far ? ' · ' + esc(v.far) : ''}</p>
      ${v.order ? `<p><b>Order:</b> ${esc(v.order)}</p>` : ''}<p>${esc(v.why || '')}</p>${v.note ? `<p class="small"><span class="status warn">${esc(v.note)}</span></p>` : ''}
      <p class="small"><a href="${esc(v.url || maps(v.name + ' ' + city))}" target="_blank" rel="noopener">${v.url && !/google\.com\/maps/.test(v.url) ? 'Website ↗' : 'Photos, map & opening hours ↗'}</a>${v.url && !/google\.com\/maps/.test(v.url) ? ` · <a href="${esc(maps(v.name + ' ' + city))}" target="_blank" rel="noopener">Map & photos ↗</a>` : ''}</p>${srcs(v.src)}</div>`;
  }
  function dayCard(d) {
    const isToday = d.date === today;
    return `<article class="card day ${isToday ? 'today' : ''}" id="day${d.n}"><div class="day-head"><span class="dnum">${d.n}</span><div><h3>${esc(d.title)}</h3><p class="muted">${dayLong(d.date)}${isToday ? ' · <b>today</b>' : ''}</p></div></div>
      ${d.fly ? `<div class="dayfly"><h4>✈️ ${d.fly.length > 1 ? 'Flights' : 'Flight'} today</h4><ol class="legs">${d.fly.map(l => l.wait ? `<li class="wait">⏳ ${esc(l.wait)}</li>` : `<li><span class="lt"><b>${esc(l.dep)}</b><small>${esc(l.from)}</small></span><span class="lm"><i></i><small>${esc(l.air)} ${esc(l.no)} · ${esc(l.dur)}${l.seats ? ' · seats ' + esc(l.seats) : ''}</small></span><span class="lt r"><b>${esc(l.arr)}</b><small>${esc(l.to)}</small></span></li>`).join('')}</ol>${d.flyInfo ? `<dl class="flyinfo">${d.flyInfo.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>` : ''}</div>` : ''}
      ${d.cheer ? `<button type="button" class="cheer" data-msg="${esc(d.partyMsg || d.cheer)}" title="Tap for a surprise">${esc(d.cheer)}</button>` : ''}
      ${wxBox(d)}
      ${d.book ? `<div class="bookbox">${d.heroPhoto ? `<img class="bookimg" loading="lazy" src="${esc(d.heroPhoto.src)}" alt="${esc(d.heroPhoto.alt)}" data-alts="${esc((d.heroPhoto.alts || []).join('|'))}" onerror="var a=(this.dataset.alts||'').split('|').filter(Boolean);if(a.length){this.dataset.alts=a.slice(1).join('|');this.src=a[0];return}this.remove()">` : ''}<h4>${esc(d.book.t)}</h4>${d.book.pay ? `<p class="bookpay"><span class="pill pay">💶 we pay</span> ${esc(d.book.pay)}</p>` : ''}<ol>${d.book.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p>${d.book.links.map(l => `<a href="${esc(l.u)}" ${l.u[0] === '#' ? 'data-open="1"' : 'target="_blank" rel="noopener"'}>${esc(l.t)}${l.u[0] === '#' ? ' ↓' : ' ↗'}</a>`).join(' · ')}</p></div>` : ''}
      ${d.alert ? `<p class="note warnnote">⚠️ ${esc(d.alert)}</p>` : ''}
      ${photo(d.photo, 'dayph')}
      <h4 class="planh">🕒 The day, hour by hour</h4><ul class="plan tl">${d.plan.map(p => `<li${p.k === 'opt' ? ' class="pay"' : ''}><span class="ptime${/^\d/.test(p.time || '') ? '' : /^≈/.test(p.time || '') ? ' approx' : ' soft'}">${esc(p.time || '')}</span><span class="status ${TYPE[p.k][0]}">${TYPE[p.k][1]}</span><span class="ptxt">${esc(p.t)}</span></li>`).join('')}</ul>
      ${d.take ? `<div class="take"><h4>🎒 Take with us today</h4><ul>${d.take.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${d.friend ? `<div class="take friendbox"><h4>💌 A friend recommends</h4><ul>${d.friend.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="small"><a href="#friend">All the friend’s tips ↓</a></p></div>` : ''}
      ${d.meals ? `<p class="meals">${d.meals.map(m => `<span class="pill ${m.inc ? 'accent' : 'pay'}">${m.inc ? '' : '💶 '}${esc(m.t.replace(/on our own/, 'we pay'))}</span>`).join(' ')}</p>` : ''}
      ${(() => { const s = T.stops.find(q => q.id === d.stop); return d.sleep === false ? '' : `<div class="tonight"><p>🏨 <b>Tonight: ${esc(s.hotel)}</b>${s.addr ? ' · ' + esc(s.addr) : ''}<br>${hotelLinks(s)}</p>${mapBox(s, false)}</div>`; })()}
      <details class="recs" ${PRINT || isToday ? 'open' : ''}><summary>💡 Our tips for this day</summary>
        ${d.tips.map(t => `<div class="rec"><b>${esc(t.h)}</b><p>${esc(t.t)}${t.go ? ` <a href="${esc(t.go)}">Read more ↓</a>` : ''}</p>${t.v ? `<p class="vchips">${t.v.map(id => { const v = venue(id); return v ? `<a class="chip" href="${esc(vLink(v))}" target="_blank" rel="noopener">${esc(v.name)} ↗</a>` : ''; }).join('')}</p>` : ''}</div>`).join('')}
      </details></article>`;
  }
  function renderItinerary() {
    const first = T.days[0].date, last = T.days[T.days.length - 1].date;
    const toGo = Math.round((Date.parse(first) - Date.parse(today)) / 864e5) - 1;
    const cur = T.days.find(d => d.date === today);
    const segs = [], seen = new Set(); T.days.forEach(d => { const l = segs[segs.length - 1]; if (l && l.stop.id === d.stop) l.days.push(d); else { segs.push({ stop: T.stops.find(q => q.id === d.stop), days: [d], first: !seen.has(d.stop) }); seen.add(d.stop); } });
    const dd = a => Math.round((Date.parse(a) - Date.parse(today)) / 864e5);
    const rel = n => n < 0 ? 'overdue' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : 'in ' + n + ' days';
    const open = allItems().filter(it => it.due && !isDone(it));
    const now = open.filter(it => !it.from || it.from <= today).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
    const later = open.filter(it => it.from && it.from > today).sort((a, b) => a.from < b.from ? -1 : 1)[0];
    const todoRow = it => { const n = dd(it.due); return `<li><a href="#checklist" data-item="${esc(it.id)}"><span class="status ${n < 0 ? 'bad' : n <= 2 ? 'warn' : 'info'}">${rel(n)}</span><span>${esc(it.t)}</span></a></li>`; };
    const stopOf = d => T.stops.find(q => q.id === d.stop);
    const nye = today === '2026-12-31' || today === '2027-01-01';
    const quick = now.slice(4).filter(it => it.quick).slice(0, 2);
    let scene, caption, badge, body;
    if (cur) {
      const s = stopOf(cur), nx = T.days.find(d => d.n === cur.n + 1), c = T.climate[(cur.wx || [])[(cur.wx || []).length - 1]];
      scene = cur.scene || cur.stop; badge = `Day ${cur.n} of ${T.days.length}`;
      caption = cur.cheer ? cur.cheer.replace(/^\S+\s/, '') + ' 🎂' : nye && cur.stop === 'hue' ? 'Happy New Year from Hue!' : cur.n === T.days.length ? 'Heading home with full suitcases.' : ({ hcmc: 'Hot, loud and wonderful: hello Saigon!', mekong: 'Floating through the Mekong Delta.', hue: 'Imperial Hue — drizzle included.', hoian: 'Lantern evenings in Hoi An.', beach: 'Beach days near Hoi An.', hanoi: 'Jackets on: we are in Hanoi.', halong: 'Sailing through Ha Long Bay.' })[scene] || `Today we are in ${s.short || s.city}.`;
      body = `<h3>${esc(cur.title)}</h3>${cur.cheer ? `<button type="button" class="cheer" data-msg="${esc(cur.partyMsg || cur.cheer)}" title="Tap for a surprise">${esc(cur.cheer)}</button>` : ''}${cur.alert ? `<p class="nowalert">⚠️ ${esc(cur.alert)}</p>` : ''}
        <ul class="now plain">${(cur.cheer ? cur.plan.filter(p => p.k !== 'idea').slice(-4) : cur.plan.filter(p => p.k !== 'idea' && p.time !== 'Option').slice(0, 6)).map(p => `<li${p.k === 'opt' ? ' class="pay"' : ''}><span class="status ${TYPE[p.k][0]}">${TYPE[p.k][1]}</span><span>${p.time ? `<b>${esc(p.time)}</b> ` : ''}${esc(p.t)}</span></li>`).join('')}</ul>
        ${c ? `<p class="small">🌤 ${c.hi} °C by day, ${c.lo} °C at night · ${esc(c.sky)}. <span class="live" data-wx="${(cur.wx || []).slice(-1)[0]}|${cur.date}"></span></p>` : ''}
        ${cur.sleep === false ? '' : `<p class="small">🏨 Tonight: <b>${esc(s.hotel)}</b> · <a href="${esc(maps(s.hotelQuery || s.hotel))}" target="_blank" rel="noopener">Map ↗</a></p>`}
        ${nx ? `<p class="small muted">Tomorrow: ${esc(nx.title)}</p>` : ''}
        ${now.length ? `<h4>Still to do</h4><ul class="now">${now.slice(0, 2).map(todoRow).join('')}</ul>` : ''}`;
    } else if (toGo === 0) {
      scene = 'fly'; badge = 'We fly today!'; caption = 'Off we go — Vienna → Istanbul → Saigon.';
      body = `<h3>Today we fly ✈️</h3><ul class="now plain"><li><span class="status warn">14:00</span><span>Be at Vienna airport. Bag drop closes about 60 minutes before the flight.</span></li><li><span class="status info">16:30</span><span>TK1898 to Istanbul, landing 20:50.</span></li><li><span class="status info">02:25</span><span>TK162 to Ho Chi Minh City, landing 16:30 tomorrow.</span></li></ul>
        ${now.length ? `<h4>Before leaving home</h4><ul class="now">${now.slice(0, 4).map(todoRow).join('')}</ul>` : '<p class="small">Everything on the must-do list is ticked. Have a wonderful trip!</p>'}`;
    } else if (toGo > 0) {
      scene = 'pack'; badge = toGo + (toGo > 1 ? ' days to go' : ' day to go');
      caption = toGo > 14 ? 'Still in wintry Vienna, dreaming of palm trees.' : toGo > 3 ? 'Not long now — time to get the suitcases out.' : 'Almost there. Bags by the door!';
      body = `<h3>Important now</h3>${now.length ? `<ul class="now">${now.slice(0, 4).map(todoRow).join('')}</ul>${now.length > 4 ? `<p class="small"><a href="#checklist" data-go="checklist">+ ${now.length - 4} more with a deadline</a></p>` : ''}` : '<p class="small">Nothing with a deadline is open right now. 🎉</p>'}
        ${quick.length ? `<h4>📲 Five-minute job${quick.length > 1 ? 's' : ''} on the phone</h4><ul class="now">${quick.map(todoRow).join('')}</ul>` : ''}
        ${later ? `<p class="small muted">Coming up: ${esc(later.t)} — from ${dayShort(later.from)}.</p>` : ''}`;
    } else {
      scene = 'home'; badge = 'Home again'; caption = 'Back in Vienna, with a suitcase full of memories.';
      body = `<h3>Welcome home</h3><p class="small">18 days, six places, one boat. The whole plan stays here to look back on.</p>`;
    }
    const hp = cur && cur.heroPhoto;
    const toon = window.cartoon ? window.cartoon(scene, { looks: T.meta.cartoon, fireworks: nye, brokenWheel: !isDone({ id: 'l-repair' }), label: caption }) : '';
    $('#itinerary').innerHTML = `
      <div class="hero hero2"><div class="hero-main"><p class="eyebrow">${dayShort(T.meta.leave)} → ${dayShort(last)} ${last.slice(0, 4)} · 18 days · all booked ✓</p>
        <h1>Sophie &amp; Mohsey <br>in Vietnam <span>🌴</span></h1>
        <figure class="toon ${T.meta.photo ? 'hasphoto' : ''}">${T.meta.photo ? `<img class="usphoto ${hp ? 'sq' : ''}" src="${esc(hp ? hp.src : T.meta.photo)}" alt="${esc(hp ? hp.alt : 'Sophie and Mohsey as cartoon characters in Hoi An at sunset, with lanterns and the Japanese bridge behind them')}" data-alts="${esc(hp ? (hp.alts || []).join('|') : '')}" onerror="var a=(this.dataset.alts||'').split('|').filter(Boolean);if(a.length){this.dataset.alts=a.slice(1).join('|');this.src=a[0];return}this.parentNode.classList.remove('hasphoto');this.remove()">` : ''}${toon}<span class="toonbadge">${esc(badge)}</span><figcaption>${esc(caption)}</figcaption></figure></div>
        <div class="hero-card nowcard"><small>${dayLong(today)}</small>${body}
          <p class="muted small" id="prog"></p>
          <div class="hero-cta">${cur ? `<a class="btn primary" href="#day${cur.n}">Open today · day ${cur.n}</a>` : ''}<button class="btn ${cur ? '' : 'primary'}" data-go="checklist">Open the checklist</button></div></div></div>
      ${window.routeMap ? window.routeMap(T, cur && cur.stop) : ''}
      <ul class="legend"><li><span class="status good">included</span><span>already paid with the tour</span></li><li><span class="status bad">💶 not included · we pay</span><span>optional extras and meals we pay for ourselves</span></li><li><span class="status info">free time</span><span>nothing planned, our own choice</span></li><li><span class="status neutral">08:00 · ≈13:30</span><span>a plain time is fixed by the tour or a booking; ≈ means about — our estimate</span></li></ul>
      ${PRINT ? '' : `<p class="routeline">${T.stops.map(s => `<a href="#stop-${s.id}">${s.emoji} ${esc(s.short || s.city)} <b>${s.nights}</b></a>`).join('<i>→</i>')}<span class="muted"> nights</span></p>`}
      ${PRINT ? '' : `<div class="daybar"><button class="dnav" data-dir="-1" aria-label="Earlier days" hidden>‹</button><div class="chips daychips">${T.days.map(d => `<a class="chip ${d.date === today ? 'on' : ''}" href="#day${d.n}">${d.n} · ${dayShort(d.date)}${d.fly ? ' ✈️' : ''}${d.cheer ? ' 🎂' : ''}</a>`).join('')}</div><button class="dnav" data-dir="1" aria-label="Later days" hidden>›</button></div>`}
      ${T.alerts && T.alerts.length ? `<div class="must"><h2>⚠️ Still to sort out</h2>${T.alerts.map(a => `<p><b>${esc(a.t)}</b> ${esc(a.d)}</p>`).join('')}</div>` : ''}
      <h2>✈️ Our flights</h2><div class="grid2">${T.flights.map(flightCard).join('')}</div>
      <details class="fold card" ${PRINT ? 'open' : ''}><summary><b>🧾 Everything to remember for the flights</b> — before, at the airports, in Istanbul, and if something goes wrong</summary><div class="grid2 fg">${T.flightGuide.map(g => `<div><h3>${g.icon} ${esc(g.t)}</h3><ul class="pros">${g.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>${srcs(g.src)}</div>`).join('')}</div></details>
      ${segs.map(g => { const s = g.stop; return `<section class="stop" ${g.first ? `id="stop-${s.id}"` : ''}>
        ${g.first ? `<div class="stop-head ${s.photo ? '' : 'nophoto'}">${photo(s.photo, 'wide')}<div><p class="eyebrow">${esc(s.dates)} · ${s.nights} night${s.nights > 1 ? 's' : ''}</p><h2>${s.emoji} ${esc(s.city)}</h2><p>${esc(s.intro)}</p>
          <p class="hotelline">🏨 <b>${esc(s.hotel)}</b> ${esc(s.hotelNote || '')}<br>${hotelLinks(s)}</p>
          <p class="muted small">🌡 ${esc(s.weather)}</p></div></div>${mapBox(s, !matchMedia('(max-width: 820px), (hover: none)').matches)}` : `<h2>${s.emoji} Back in ${esc(s.short || s.city)}</h2><p class="hotelline">🏨 <b>${esc(s.hotel)}</b> again for the last night. <a href="#stop-${s.id}">Places to eat and drink in ${esc(s.short || s.city)} ↑</a></p>`}
        ${g.days.map(dayCard).join('')}
        ${!g.first ? '' : `${(s.venues || []).length ? `<details class="fold card" ${PRINT ? 'open' : ''}><summary><b>🍜 Where to eat and drink in ${esc(s.short || s.city)}</b> — ${(s.venues || []).length} places with links</summary><div class="grid3">${s.venues.map(v => venueCard(v, s.city)).join('')}</div></details>` : ''}
        ${(s.dishes || []).length || (s.walks || []).length || (s.warn || []).length ? `<div class="grid3 mini3">
          ${(s.dishes || []).length ? `<div class="card"><h3>😋 Dishes not to miss</h3><ul class="pros">${s.dishes.map(x => `<li><b>${esc(x.n)}</b> — ${esc(x.d)}</li>`).join('')}</ul></div>` : ''}
          ${(s.walks || []).length ? `<div class="card"><h3>🚶 Walks and free things</h3><ul class="pros">${s.walks.map(x => `<li><b>${esc(x.n)}</b>${x.t ? ' (' + esc(x.t) + ')' : ''} — ${esc(x.d)}</li>`).join('')}</ul></div>` : ''}
          ${(s.warn || []).length ? `<div class="card"><h3>⚠️ Good to know</h3><ul class="cons">${s.warn.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>` : ''}
        ${(s.extra || []).map(x => `<details class="fold card" ${x.id ? `id="${x.id}"` : ''} ${PRINT || x.id ? 'open' : ''}><summary><b>${esc(x.t)}</b></summary>${x.p.map(p => `<p>${esc(p)}</p>`).join('')}${x.list ? `<ul class="pros">${x.list.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}${srcs(x.src)}</details>`).join('')}`}
      </section>`; }).join('')}
      ${T.clothes ? `<section class="stop" id="clothes"><h2>🧥 ${esc(T.clothes.t)}</h2><p class="muted">${esc(T.clothes.p)}</p><div class="grid3">${T.clothes.rows.map(r => `<div class="card"><p class="eyebrow">${esc(r.dates)}</p><h3>${esc(r.place)}</h3><p><b>${esc(r.temp)}</b></p><p>${esc(r.feel)}</p></div>`).join('')}<div class="card"><h3>👕 Packing rules</h3><ul class="pros">${T.clothes.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></section>` : ''}
      ${T.friend ? `<section class="stop" id="friend"><h2>💌 ${esc(T.friend.t)}</h2>${T.friend.p.map(x => `<p class="muted">${esc(x)}</p>`).join('')}
        ${T.friend.cities.map(c => `<details class="fold card scam" ${PRINT ? 'open' : ''}><summary><b>📍 ${esc(c.place)}</b> — ${esc(c.when)}</summary><dl>${c.items.map(i => `<dt>${esc(i[0])}</dt><dd>${esc(i[1])}</dd>`).join('')}<dt>🍜 Dishes to try</dt><dd>${c.dishes.map(x => `<b>${esc(x[0])}</b> — ${esc(x[1])}`).join('<br>')}</dd></dl></details>`).join('')}
        <div class="grid3">${T.friend.general.map(g => `<div class="card"><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p></div>`).join('')}</div>
        <p class="small">${T.friend.src.map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])} ↗</a>`).join(' · ')}</p></section>` : ''}
      <section class="stop"><h2>🧭 Useful every day</h2><div class="grid3">${T.practical.map(p => `<div class="card"><div class="ico">${p.icon}</div><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>${srcs(p.src)}</div>`).join('')}</div></section>
      ${T.taxi ? `<section class="stop" id="taxi"><h2>🚕 ${esc(T.taxi.t)}</h2>${T.taxi.p.map(x => `<p class="muted">${esc(x)}</p>`).join('')}
        <div class="card applist"><h3>${esc(T.taxi.appsT)}</h3>${T.taxi.apps.map(o => `<div class="app"><a href="${esc(o.url)}" target="_blank" rel="noopener" aria-hidden="true" tabindex="-1"><img src="${esc(o.icon)}" alt="" width="64" height="64" onerror="this.style.visibility='hidden'"></a><div><h4><a href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.name)}</a></h4><p>${esc(o.d)}</p><p class="small muted">${esc(o.price)}</p><p><a class="btn small primary" href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.link)} ↗</a>${o.url2 ? ` <a class="btn small" href="${esc(o.url2)}" target="_blank" rel="noopener">${esc(o.link2)} ↗</a>` : ''}</p></div></div>`).join('')}${T.taxi.appsNote ? `<p class="small muted">${esc(T.taxi.appsNote)}</p>` : ''}</div>
        ${T.taxi.check ? `<div class="must carcheck"><h3>🚨 ${esc(T.taxi.check.t)}</h3><ol>${T.taxi.check.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p>${esc(T.taxi.check.why)}</p></div>` : ''}
        <div class="grid2"><div class="card"><h3>📲 Set up at home</h3><ul class="pros">${T.taxi.setup.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="card"><h3>🛡 How not to get scammed</h3><ul class="pros">${T.taxi.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${srcs(T.taxi.src)}</div></div></section>` : ''}
      ${T.scams ? `<section class="stop" id="scams"><h2>🛡 ${esc(T.scams.t)}</h2>${T.scams.p.map(x => `<p class="muted">${esc(x)}</p>`).join('')}
        <div class="card golden"><h3>Our five rules</h3><ol>${T.scams.golden.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="small">${esc(T.scams.phrase)}</p></div>
        ${T.scams.groups.map(g => `<details class="fold card scam" ${PRINT ? 'open' : ''}><summary><b>${g.icon} ${esc(g.t)}</b> — ${g.items.length} to know</summary><dl>${g.items.map(i => `<dt>${esc(i[0])}</dt><dd>${esc(i[1])}</dd>`).join('')}</dl></details>`).join('')}
        <h3 class="subh">Place by place</h3><div class="grid3">${T.scams.cities.map(c => `<div class="card"><h3>${esc(c.place)}</h3><p>${esc(c.d)}</p></div>`).join('')}<div class="card"><h3>If it happens anyway</h3><ul class="pros">${T.scams.help.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
        <p class="small">${srcs(T.scams.src)}</p></section>` : ''}
      ${T.wheels ? `<section class="stop" id="wheels"><h2>🛵 ${esc(T.wheels.t)}</h2>${T.wheels.p.map(x => `<p class="muted">${esc(x)}</p>`).join('')}
        <div class="card whl"><ul class="whplaces">${T.wheels.places.map(r => `<li class="${r.best ? 'best' : ''}"><b>${esc(r.place)}</b><span class="status ${r.best ? 'good' : 'info'}">${esc(r.how)}</span><span>${esc(r.why)}</span></li>`).join('')}</ul></div>
        <h3 class="subh">In Hoi An: which wheels?</h3><div class="grid2 insopt">${T.wheels.options.map((o, i) => `<div class="card ${i ? '' : 'pick'}"><p class="eyebrow">${esc(o.tag)}</p><h3>${esc(o.name)}</h3><p class="big2">${esc(o.price)}</p><p>${esc(o.d)}</p></div>`).join('')}</div>
        <h3 class="subh">Where to ride</h3><div class="grid2">${T.wheels.routes.map(r => `<div class="card"><h3>${esc(r.t)}</h3><p class="eyebrow">${esc(r.len)}</p><p>${esc(r.d)}</p><p class="small">${r.links.map(l => `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)} ↗</a>`).join(' · ')}</p></div>`).join('')}</div>
        <p class="note warnnote">${esc(T.wheels.notFor)}</p>
        <details class="fold card" ${PRINT ? 'open' : ''}><summary><b>⚠️ Before renting anything with a motor</b> — licence, insurance, helmets and the old-town hours</summary><ul class="pros">${T.wheels.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${srcs(T.wheels.src)}</details></section>` : ''}
      ${T.insurance ? `<section class="stop"><h2>🩺 ${esc(T.insurance.t)}</h2>${T.insurance.p.map(x => `<p class="muted">${esc(x)}</p>`).join('')}<div class="grid2 insopt">${(T.insurance.options || []).map((o, i) => `<div class="card ${i ? '' : 'pick'}"><p class="eyebrow">${esc(o.tag)}</p><h3>${esc(o.name)}</h3><p class="big2">${esc(o.price)}</p><p>${esc(o.d)}</p><p><a class="btn small" href="${esc(o.url)}" target="_blank" rel="noopener">${esc(o.link)} ↗</a></p></div>`).join('')}</div><div class="card"><ul class="pros">${T.insurance.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${T.insurance.cards ? srcs(T.insurance.cards).replace('Source: ', 'Card terms: ') + '<br>' : ''}${srcs(T.insurance.src)}</div></section>` : ''}
      <section class="stop"><h2>💶 What we have paid</h2><div class="tablewrap"><table class="tbl"><tbody>${T.paid.map(p => `<tr><td><b>${esc(p.t)}</b><br><small>${esc(p.d)}</small></td><td>${esc(p.v)}</td></tr>`).join('')}</tbody></table></div></section>
      <p class="muted small">Photos are from Wikimedia Commons; tap a photo credit for the licence. Restaurant links open Google Maps or the place’s own website, where you can see photos, opening hours and the menu. Opening times and prices change — check the day before.</p>`;
    updateProgress();
    dayBar(); liveWx();
  }

  /* ---------- checklist ---------- */
  let todo = ls.get('todo', {});
  const isDone = it => (it.id in todo) ? !!todo[it.id] : !!it.done;
  const allItems = () => T.checklist.flatMap(g => g.items);
  function updateProgress() {
    const a = allItems(), n = a.filter(isDone).length, m = T.checklist[0].items, mn = m.filter(isDone).length;
    const el = $('#prog'); if (el) el.innerHTML = `Checklist: <b>${n} of ${a.length}</b> done · must-do: <b>${mn} of ${m.length}</b>`;
    const b = $('#cl-bar'); if (b) { b.style.width = (n / a.length * 100) + '%'; $('#cl-txt').textContent = `${n} of ${a.length} done`; }
    $$('[data-gcount]').forEach(e => { const g = T.checklist[+e.dataset.gcount]; e.textContent = g.items.filter(isDone).length + ' / ' + g.items.length; });
  }
  const item = it => `<label class="check todo"><input type="checkbox" data-todo="${esc(it.id)}" ${isDone(it) ? 'checked' : ''}><span><b>${esc(it.t)}</b> ${it.when ? `<em>${esc(it.when)}</em>` : ''}<small>${esc(it.d || '')} ${it.links ? srcs(it.links).replace('Source: ', 'Links: ') : ''}${srcs(it.src)}</small></span></label>`;
  function renderChecklist() {
    const [must, ...rest] = T.checklist;
    $('#checklist').innerHTML = `<div class="head"><div><h2>Checklist</h2><p class="muted">Everything left to do before and during the trip. Tick things off — the ticks are shared between us once online saving is on.</p></div></div>
      <div class="card progress"><div class="pbar"><i id="cl-bar"></i></div><span id="cl-txt"></span></div>
      <div class="must"><h2>⚠️ ${esc(must.t)}</h2><p>${esc(must.d || '')}</p>${must.items.map(item).join('')}</div>
      <div class="grid2">${rest.map((g, i) => `<div class="card"><div class="head"><h3>${g.icon} ${esc(g.t)}</h3><span class="pill" data-gcount="${i + 1}"></span></div>${g.d ? `<p class="muted small">${esc(g.d)}</p>` : ''}${g.items.map(item).join('')}</div>`).join('')}</div>`;
    updateProgress();
  }

  /* ---------- tabs ---------- */
  let tab = 'itinerary';
  function go(t, keep) {
    tab = t === 'checklist' ? 'checklist' : 'itinerary';
    $$('.tabpane').forEach(p => p.hidden = !PRINT && p.id !== tab);
    $$('nav [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === tab));
    (tab === 'checklist' ? renderChecklist : renderItinerary)();
    if (!keep) window.scrollTo({ top: 0 });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.item) { e.preventDefault(); history.replaceState(null, '', '#checklist'); go('checklist'); const box = document.querySelector(`[data-todo="${t.dataset.item}"]`); if (box) { const row = box.closest('label'); row.scrollIntoView({ block: 'center' }); row.classList.add('flash'); setTimeout(() => row.classList.remove('flash'), 2500); } return; }
    if (t.dataset.go) { e.preventDefault(); history.replaceState(null, '', '#' + t.dataset.go); return go(t.dataset.go); }
    if (t.id === 'theme') { const r = document.documentElement; const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('smv.theme', JSON.stringify(r.dataset.theme)); } catch (x) { } }
    if (t.id === 'print') window.open('itinerary.pdf', '_blank');
  });
  function dayBar() {
    const bar = document.querySelector('.daychips'); if (!bar) return;
    const [prev, next] = document.querySelectorAll('.dnav');
    if (dayBar.ac) dayBar.ac.abort(); dayBar.ac = new AbortController(); const signal = dayBar.ac.signal;
    const upd = () => { const max = bar.scrollWidth - bar.clientWidth; prev.hidden = bar.scrollLeft < 4; next.hidden = bar.scrollLeft > max - 4; };
    bar.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd, { signal });
    bar.addEventListener('wheel', e => { if (bar.scrollWidth <= bar.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); bar.scrollLeft += e.deltaY; }, { passive: false });
    [prev, next].forEach(b => b.onclick = () => bar.scrollBy({ left: b.dataset.dir * bar.clientWidth * 0.7, behavior: 'smooth' }));
    let sx = null, sl = 0, moved = false;
    bar.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { sx = e.clientX; sl = bar.scrollLeft; moved = false; } });
    addEventListener('pointermove', e => { if (sx === null) return; if (Math.abs(e.clientX - sx) > 5) moved = true; if (moved) bar.scrollLeft = sl - (e.clientX - sx); }, { signal });
    addEventListener('pointerup', () => { sx = null; }, { signal });
    bar.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    bar.addEventListener('dragstart', e => e.preventDefault());
    const on = bar.querySelector('.on'); if (on) bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2;
    upd();
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[data-open]'); if (!a) return; const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); t.open = true; t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.map && d.open && !d.querySelector('iframe')) d.insertAdjacentHTML('beforeend', `<iframe class="map" loading="lazy" title="Hotel map" src="${esc(d.dataset.map)}"></iframe>`); }, true);
  document.addEventListener('change', e => { const d = e.target.dataset; if (d.todo) { todo[d.todo] = e.target.checked; ls.set('todo', todo); updateProgress(); } });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'checklist' || h === 'itinerary') go(h); else if (/^(day|stop-)/.test(h) && tab !== 'itinerary') { go('itinerary', true); const el = document.getElementById(h); if (el) el.scrollIntoView(); } });

  try { const th = JSON.parse(localStorage.getItem('smv.theme')); if (th) document.documentElement.dataset.theme = th; } catch (e) { }
  try { localStorage.setItem('trips.summary.vietnam', JSON.stringify({ total: T.meta.paidEur, route: T.meta.routeName, flight: 'Turkish Airlines', nights: 17, d0: T.days[0].date, d1: T.days[T.days.length - 1].date, at: Date.now() })); } catch (e) { }
  if (PRINT) { document.body.classList.add('print'); renderChecklist(); renderItinerary(); $$('.tabpane').forEach(p => p.hidden = false); }
  else { const h = location.hash.slice(1); go(h === 'checklist' ? 'checklist' : 'itinerary', true); if (/^(day|stop-)/.test(h)) { const el = document.getElementById(h); if (el) el.scrollIntoView(); } }
  pull(); setInterval(() => { if (syncOn && !document.hidden) pull(); }, 15000);
})();
