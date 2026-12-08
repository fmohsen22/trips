/* Route map: the whole trip drawn on an outline of Vietnam (map-data.js).
   window.routeMap(T, currentStopId) returns the HTML for the map and the list of steps beside it. */
(() => {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Where each stop sits (lon, lat), a small nudge for stops that share a spot, and where its label goes.
  const PLACE = {
    hcmc:   { at: [106.70, 10.78], label: [15, -3], name: 'Saigon' },
    hue:    { at: [107.59, 16.47], label: [-15, -6], end: true },
    hoian:  { at: [108.33, 15.88], label: [26, -3], tick: 24, name: 'Hoi An old town' },
    beach:  { at: [108.33, 15.88], nudge: [13, 11], label: [15, 16], lead: [6, 6, 12, 12], name: 'Hoi An beach' },
    hanoi:  { at: [105.85, 21.03], label: [-12, 16], end: true, dates: '11–13 + 14–15 Jan' },
    halong: { at: [107.07, 20.91], label: [14, -3], dates: '13–14 Jan · on the boat' } };
  const MEKONG = [106.10, 10.22];

  window.routeMap = function (T, here) {
    const M = window.VNMAP; if (!M || !T) return '';
    const X = lon => (lon - M.lon0) * M.kx, Y = lat => (M.lat0 - lat) * M.k, f = n => n.toFixed(1);
    const pos = {}; T.stops.forEach(s => { const p = PLACE[s.id]; if (p) pos[s.id] = [X(p.at[0]) + (p.nudge ? p.nudge[0] : 0), Y(p.at[1]) + (p.nudge ? p.nudge[1] : 0)]; });
    const toward = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; };
    // A curved flight from a to b; "bend" pushes the middle sideways. It stops just short of both markers.
    const flight = (a, b, bend, cls) => { const c = [(a[0] + b[0]) / 2 + bend[0], (a[1] + b[1]) / 2 + bend[1]], s = toward(a, c, 11), e = toward(b, c, 14); return `<path class="tm-fly ${cls || ''}" d="M${f(s[0])} ${f(s[1])}Q${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])}" marker-end="url(#tm-arrow)"/>`; };
    const road = (a, b) => `<path class="tm-road" d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}"/>`;
    const note = (x, y, l1, l2, end) => `<text class="tm-note" x="${f(x)}" y="${f(y)}" ${end ? 'text-anchor="end"' : ''}>${esc(l1)}${l2 ? `<tspan x="${f(x)}" dy="11.5">${esc(l2)}</tspan>` : ''}</text>`;
    const mk = [X(MEKONG[0]), Y(MEKONG[1])], edgeIn = [-4, pos.hcmc[1] - 30], edgeOut = [-4, pos.hanoi[1] - 46];
    const stops = T.stops.map((s, i) => { const p = PLACE[s.id], c = pos[s.id]; if (!p) return '';
      const lx = c[0] + p.label[0], ly = c[1] + p.label[1];
      return `<a href="#stop-${esc(s.id)}" class="tm-stop ${s.id === here ? 'here' : ''}">${s.id === here ? `<circle class="tm-pulse" cx="${f(c[0])}" cy="${f(c[1])}" r="9"/>` : ''}
        ${p.tick ? `<path class="tm-lead" d="M${f(c[0] + 10)} ${f(c[1] - 3)}h${p.tick - 12}"/>` : ''}${p.lead ? `<path class="tm-lead" d="M${f(c[0] + p.lead[0])} ${f(c[1] + p.lead[1])}L${f(c[0] + p.lead[2])} ${f(c[1] + p.lead[3])}"/>` : ''}
        <circle class="tm-dot" cx="${f(c[0])}" cy="${f(c[1])}" r="9"/><text class="tm-num" x="${f(c[0])}" y="${f(c[1] + 3.8)}">${i + 1}</text>
        <text class="tm-name" x="${f(lx)}" y="${f(ly)}" ${p.end ? 'text-anchor="end"' : ''}>${esc(p.name || s.short || s.city)}<tspan class="tm-date" x="${f(lx)}" dy="12">${esc(p.dates || s.dates)}</tspan></text></a>`; }).join('');
    const svg = `<svg class="tm" viewBox="0 0 ${M.w} ${M.h}" role="img" aria-label="Map of Vietnam with our route: Saigon, Hue, Hoi An, the beach, Hanoi and Ha Long Bay, and the flights between them">
      <defs><marker id="tm-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="tm-head" d="M0 1L9 5L0 9Z"/></marker><clipPath id="tm-clip"><rect width="${M.w}" height="${M.h}" rx="14"/></clipPath></defs>
      <g clip-path="url(#tm-clip)"><rect class="tm-sea" width="${M.w}" height="${M.h}"/><path class="tm-land" d="${M.land}"/><path class="tm-vn" d="${M.vn}"/>
      <text class="tm-country" x="238" y="36">CHINA</text><text class="tm-country" x="62" y="168">LAOS</text><text class="tm-country" x="12" y="262">THAILAND</text><text class="tm-country" x="52" y="352">CAMBODIA</text><text class="tm-sealabel" x="286" y="372">East Sea</text>
      ${flight(edgeIn, pos.hcmc, [0, -6], 'far')}${flight(pos.hanoi, edgeOut, [0, 6], 'far')}
      ${flight(pos.hcmc, pos.hue, [-34, -4])}${flight(pos.hoian, pos.hanoi, [16, -8])}
      ${road(pos.hue, pos.hoian)}${road(pos.hanoi, pos.halong)}<path class="tm-trip" d="M${f(pos.hcmc[0])} ${f(pos.hcmc[1])}L${f(mk[0])} ${f(mk[1])}"/>
      <circle class="tm-small" cx="${f(mk[0])}" cy="${f(mk[1])}" r="4"/>
      ${note(8, pos.hcmc[1] - 52, '✈ from Vienna via Istanbul', '28–29 Dec')}${note(8, pos.hanoi[1] - 64, '✈ home to Vienna', '15 Jan')}
      ${note(pos.hcmc[0] - 24, (pos.hcmc[1] + pos.hue[1]) / 2 - 4, '✈ 31 Dec', '1 h 25', true)}${note(pos.hoian[0] - 4, (pos.hoian[1] + pos.hanoi[1]) / 2 + 26, '✈ 11 Jan · 1 h 20', 'from Da Nang')}
      ${note(mk[0] - 8, mk[1] + 14, 'Mekong Delta', 'day trip · 30 Dec', true)}
      ${stops}
      <g class="tm-key" transform="translate(${M.w - 112} ${M.h - 58})"><rect class="tm-keybox" x="-8" y="-12" width="112" height="62" rx="8"/><path class="tm-fly" d="M0 0h26"/><text class="tm-note" x="34" y="3.5">flight</text><path class="tm-road" d="M0 16h26"/><text class="tm-note" x="34" y="19.5">by road</text><circle class="tm-dot" cx="13" cy="35" r="7"/><text class="tm-num" x="13" y="38.5">1</text><text class="tm-note" x="34" y="38.5">stop · tap it</text></g></g></svg>`;
    const steps = (T.route || []).map(r => { const s = r.id && T.stops.find(q => q.id === r.id), n = s ? T.stops.indexOf(s) + 1 : 0;
      return s ? `<li class="st ${r.id === here ? 'here' : ''}"><a href="#stop-${esc(s.id)}"><span class="tmn">${n}</span><span><b>${esc(r.t || s.short || s.city)}</b> · ${esc(r.dates || s.dates)} · ${esc(r.d || (s.nights + (s.nights > 1 ? ' nights' : ' night')))}${r.id === here ? ' <em>📍 we are here</em>' : ''}</span></a></li>`
        : `<li class="mv"><span class="tmi">${r.k === 'fly' ? '✈️' : r.k === 'boat' ? '⛵' : '🚐'}</span><span><b>${esc(r.when)}</b> · ${esc(r.t)}</span></li>`; }).join('');
    const wide = typeof matchMedia === 'function' && matchMedia('(min-width: 821px)').matches, print = /[?&]print=1/.test(location.search);
    return `<section class="tmwrap" id="route"><h2>🗺 Our route on the map</h2><div class="card tmcard"><div class="tmfig">${svg}</div>
      <details class="tmsteps" ${wide || print ? 'open' : ''}><summary><b>The route step by step</b> — ${T.stops.length} stops, two flights inside Vietnam</summary><ol>${steps}</ol></details></div></section>`;
  };
})();
