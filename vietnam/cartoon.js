/* Little cartoon of the two of us, drawn to match where we are on the trip.
   window.cartoon(scene, opts) returns an SVG string. Looks are set in trip-data.js (meta.cartoon). */
(function () {
  'use strict';
  const W = 320, H = 200, G = 172;
  let uid = 0;

  function person(cx, o) {
    const dir = o.side === 'left' ? 1 : -1;           // which way the partner is
    const skin = o.skin || '#f1c9a5', hair = o.hair || '#2b2019', top = o.top || '#2a9d8f', legs = o.legs || '#33415c';
    const p = [];
    const sw = 'stroke-linecap="round" stroke-linejoin="round"';
    // long hair sits behind everything
    if (o.long) p.push(`<path d="M-15,-78 a15,15 0 0 1 30,0 v20 q0,5 -5,5 h-20 q-5,0 -5,-5z" fill="${hair}"/>`);
    // outer arm (behind body)
    const out = -dir;
    const arm = { down: [out * 17, -30], wave: [out * 25, -84], bag: [out * 18, -32], up: [out * 14, -90] }[o.arm || 'down'];
    p.push(`<path d="M${out * 11},-56 L${arm[0]},${arm[1]}" stroke="${o.sleeve || top}" stroke-width="7" fill="none" ${sw}/><circle cx="${arm[0]}" cy="${arm[1]}" r="3.6" fill="${skin}"/>`);
    // legs
    if (o.shorts) {
      p.push(`<rect x="-9.5" y="-28" width="8" height="26" rx="4" fill="${skin}"/><rect x="1.5" y="-28" width="8" height="26" rx="4" fill="${skin}"/>`);
      p.push(`<path d="M-12,-34 h24 v14 q0,3 -3,3 h-6 l-3,-6 l-3,6 h-6 q-3,0 -3,-3z" fill="${legs}"/>`);
    } else if (o.skirt) {
      p.push(`<rect x="-8.5" y="-22" width="7" height="20" rx="3.5" fill="${skin}"/><rect x="1.5" y="-22" width="7" height="20" rx="3.5" fill="${skin}"/>`);
      p.push(`<path d="M-12,-34 h24 l5,18 q-17,6 -34,0z" fill="${legs}"/>`);
    } else {
      p.push(`<rect x="-10" y="-30" width="9" height="28" rx="4" fill="${legs}"/><rect x="1" y="-30" width="9" height="28" rx="4" fill="${legs}"/>`);
    }
    p.push(`<ellipse cx="-6" cy="-1" rx="7" ry="3.5" fill="${o.shoes || '#3b3b3b'}"/><ellipse cx="6" cy="-1" rx="7" ry="3.5" fill="${o.shoes || '#3b3b3b'}"/>`);
    // body
    p.push(`<rect x="-13.5" y="-63" width="27" height="${o.jacket ? 40 : 36}" rx="9" fill="${top}"/>`);
    if (o.jacket) p.push(`<path d="M0,-61 v36" stroke="rgba(0,0,0,.22)" stroke-width="1.6" ${sw}/><circle cx="3.5" cy="-48" r="1" fill="rgba(0,0,0,.25)"/><circle cx="3.5" cy="-40" r="1" fill="rgba(0,0,0,.25)"/>`);
    if (o.stripe) p.push(`<path d="M-13,-50 h26 M-13,-43 h26" stroke="rgba(255,255,255,.55)" stroke-width="2.4"/>`);
    // inner arm, reaching for the partner's hand
    p.push(`<path d="M${dir * 11},-56 L${dir * 23},-37" stroke="${o.sleeve || top}" stroke-width="7" fill="none" ${sw}/><circle cx="${dir * 24}" cy="-36" r="3.8" fill="${skin}"/>`);
    // scarf
    if (o.scarf) p.push(`<rect x="-11" y="-67" width="22" height="7" rx="3.5" fill="${o.scarf}"/><rect x="${out * 3 - 3}" y="-63" width="6" height="15" rx="3" fill="${o.scarf}"/>`);
    // head
    p.push(`<circle cx="0" cy="-77" r="13" fill="${skin}"/>`);
    if (o.beard) p.push(`<path d="M-13,-76 A13,13 0 0 0 13,-76 Q9,-69 0,-69.5 Q-9,-69 -13,-76z" fill="${hair}"/>`);
    if (o.long) p.push(`<path d="M-13.4,-77 a13.4,13.4 0 0 1 26.8,0 q-3,-8 -11,-8 q-9,1 -15.8,8z" fill="${hair}"/>`);
    else p.push(`<path d="M-13.4,-78 a13.4,13.4 0 0 1 26.8,0 q-4,-7 -13.4,-7 q-9.4,0 -13.4,7z" fill="${hair}"/>`);
    p.push(`<circle cx="-7.5" cy="-73" r="2.6" fill="#f39a8b" opacity=".45"/><circle cx="7.5" cy="-73" r="2.6" fill="#f39a8b" opacity=".45"/>`);
    if (o.shades) p.push(`<rect x="-10" y="-81.5" width="8.5" height="6" rx="2.5" fill="#1d1d1d"/><rect x="1.5" y="-81.5" width="8.5" height="6" rx="2.5" fill="#1d1d1d"/><path d="M-1.5,-79 h3" stroke="#1d1d1d" stroke-width="1.4"/>`);
    else {
      p.push(`<circle cx="-4.6" cy="-78.5" r="1.5" fill="#222"/><circle cx="4.6" cy="-78.5" r="1.5" fill="#222"/>`);
      if (o.glasses) p.push(`<circle cx="-4.6" cy="-78.5" r="4" fill="none" stroke="#333" stroke-width="1.1"/><circle cx="4.6" cy="-78.5" r="4" fill="none" stroke="#333" stroke-width="1.1"/><path d="M-.6,-78.5 h1.2" stroke="#333" stroke-width="1.1"/>`);
    }
    p.push(`<path d="M-4,-73.5 q4,4 8,0" stroke="${o.beard ? '#fff' : '#8a3b2f'}" stroke-width="1.5" fill="none" ${sw}/>`);
    if (o.hat === 'cone') p.push(`<path d="M-22,-84 L0,-101 L22,-84 Q0,-79 -22,-84z" fill="#ecd599" stroke="#b9974b" stroke-width="1"/><path d="M-11,-92.5 L0,-101 L11,-92.5" fill="none" stroke="#b9974b" stroke-width=".7"/>`);
    if (o.hat === 'beanie') p.push(`<path d="M-13.6,-80 a13.6,13.6 0 0 1 27.2,0 z" fill="${o.hatColor || '#c44536'}"/><rect x="-14.5" y="-83" width="29" height="5" rx="2.5" fill="${o.hatBand || '#fff'}"/><circle cx="0" cy="-94" r="3.2" fill="${o.hatBand || '#fff'}"/>`);
    if (o.hat === 'sun') p.push(`<ellipse cx="0" cy="-86" rx="21" ry="4.5" fill="#f2e3b3" stroke="#c9a85c" stroke-width=".8"/><path d="M-11,-87 a11,9 0 0 1 22,0z" fill="#f2e3b3" stroke="#c9a85c" stroke-width=".8"/><path d="M-11,-88 h22" stroke="#d1495b" stroke-width="2"/>`);
    return `<g transform="translate(${cx},${G}) scale(${o.scale || 1})">${p.join('')}</g>`;
  }

  function suitcase(x, color, broken) {
    return `<g transform="translate(${x},${G})"><path d="M0,-52 v20" stroke="#555" stroke-width="2"/><path d="M-5,-52 h10" stroke="#555" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="-11" y="-36" width="22" height="31" rx="4" fill="${color}"/><path d="M-11,-26 h22 M-11,-15 h22" stroke="rgba(0,0,0,.18)" stroke-width="1.4"/>
      <circle cx="-7" cy="-2.5" r="2.8" fill="#222"/>${broken ? `<circle cx="17" cy="-2.5" r="2.8" fill="#222"/><path d="M12,-8 l3,-3 M16,-9 l1,-4 M20,-7 l4,-2" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>` : `<circle cx="7" cy="-2.5" r="2.8" fill="#222"/>`}</g>`;
  }
  const cloud = (x, y, s, o) => `<g transform="translate(${x},${y}) scale(${s})" fill="#fff" opacity="${o || .9}"><ellipse cx="0" cy="0" rx="16" ry="7"/><ellipse cx="-8" cy="-5" rx="8" ry="6"/><ellipse cx="5" cy="-7" rx="10" ry="8"/></g>`;
  const plane = (x, y, s, rot) => `<g transform="translate(${x},${y}) rotate(${rot || 0}) scale(${s})"><path d="M-30,0 q0,-6 8,-6 h34 q14,0 16,6 q-2,6 -16,6 h-34 q-8,0 -8,-6z" fill="#fff"/><path d="M-28,-4 l-9,-13 h8 l10,12z" fill="#d1343f"/><path d="M-2,2 l-14,17 h8 l18,-15z" fill="#dfe6ee"/><path d="M-2,-3 l-9,-11 h6 l13,10z" fill="#eef2f6"/><path d="M6,-2 h14" stroke="#7aa7d6" stroke-width="2" stroke-linecap="round"/></g>`;
  const palm = (x, y, s, lean) => `<g transform="translate(${x},${y}) scale(${s}) rotate(${lean || 0})"><path d="M0,0 q-5,-32 3,-62" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g fill="#2f9e58"><path d="M3,-62 q-24,-14 -40,2 q20,-6 40,-2z"/><path d="M3,-62 q24,-16 42,-2 q-22,-6 -42,2z"/><path d="M3,-62 q-16,-24 -34,-22 q18,4 34,22z"/><path d="M3,-62 q14,-26 34,-24 q-18,6 -34,24z"/><path d="M3,-62 q-2,-22 -6,-30 q10,8 6,30z"/></g><circle cx="1" cy="-58" r="2.6" fill="#6b4420"/><circle cx="6" cy="-57" r="2.4" fill="#6b4420"/></g>`;
  const sun = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c || '#ffd166'}"/><circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${c || '#ffd166'}" opacity=".22"/>`;
  const firework = (x, y, r, c) => { let s = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<path d="M${(x + Math.cos(a) * r * .35).toFixed(1)},${(y + Math.sin(a) * r * .35).toFixed(1)} L${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`; } return s + `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`; };
  const rain = () => { let s = ''; for (let i = 0; i < 26; i++) { const x = (i * 53) % 320, y = (i * 37) % 120; s += `<path d="M${x},${y} l-3,9" stroke="#cfe3f5" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`; } return s; };
  const snow = () => { let s = ''; for (let i = 0; i < 34; i++) { const x = (i * 47 + 11) % 320, y = (i * 29 + 7) % 150; s += `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * .5}" fill="#fff" opacity=".85"/>`; } return s; };
  const umbrella = (x, y, c) => `<g transform="translate(${x},${y})"><path d="M0,0 v44" stroke="#555" stroke-width="2"/><path d="M-32,2 a32,26 0 0 1 64,0 q-8,-6 -16,0 q-8,-6 -16,0 q-8,-6 -16,0 q-8,-6 -16,0z" fill="${c}"/></g>`;

  const SCENES = {
    pack(o, cfg) {
      const bg = `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>${snow()}
        <g fill="#1d3350"><rect x="0" y="118" width="46" height="60"/><rect x="40" y="104" width="34" height="70"/><path d="M84,174 v-58 l10,-34 l10,34 v58z"/><rect x="112" y="124" width="52" height="50"/><rect x="230" y="110" width="40" height="64"/><rect x="266" y="126" width="60" height="50"/><path d="M196,174 v-42 a16,16 0 0 1 32,0 v42z"/></g>
        <g fill="#ffd97a" opacity=".85"><rect x="48" y="114" width="5" height="6"/><rect x="58" y="126" width="5" height="6"/><rect x="122" y="134" width="5" height="6"/><rect x="140" y="134" width="5" height="6"/><rect x="240" y="120" width="5" height="6"/><rect x="252" y="134" width="5" height="6"/><rect x="280" y="136" width="5" height="6"/></g>
        ${plane(262, 34, .62, -14)}<path d="M150,62 q50,-6 92,-22" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 5" fill="none" opacity=".8"/>
        <path d="M0,166 q160,-12 320,0 v40 h-320z" fill="#eef4f9"/>
        <g><ellipse cx="160" cy="46" rx="34" ry="21" fill="#fff"/><circle cx="150" cy="74" r="5" fill="#fff"/><circle cx="154" cy="84" r="3" fill="#fff"/><text x="160" y="54" font-size="22" text-anchor="middle">🌴☀️</text></g>`;
      return bg + suitcase(111, '#e76f51', false) + suitcase(209, '#3d8fb5', o.brokenWheel)
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#2f6f4f', jacket: true, scarf: '#e9c46a', arm: 'bag', hat: 'beanie', hatColor: '#264653' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#c44536', jacket: true, scarf: '#f4f1de', arm: 'bag', hat: 'beanie', hatColor: '#e9c46a', hatBand: '#fff' }));
    },
    fly(o, cfg) {
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>${cloud(52, 46, 1.3)}${cloud(250, 78, 1.1)}${cloud(150, 28, .8, .7)}${plane(214, 44, 1.15, -10)}
        <rect y="160" width="${W}" height="40" fill="#9aa5b1"/><path d="M0,182 h320" stroke="#fff" stroke-width="2" stroke-dasharray="14 12"/>`
        + suitcase(111, '#e76f51', false) + suitcase(209, '#3d8fb5', false)
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#2f6f4f', jacket: true, arm: 'wave' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#c44536', jacket: true, arm: 'wave' }));
    },
    hcmc(o, cfg) {
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>${sun(250, 52, 22)}
        <g fill="#5b3a6b"><rect x="8" y="88" width="34" height="90"/><rect x="48" y="62" width="26" height="116"/><path d="M82,178 v-128 q10,-22 20,0 v128z"/><rect x="230" y="96" width="30" height="80"/><rect x="264" y="74" width="26" height="104"/><rect x="292" y="106" width="30" height="72"/></g>
        <g fill="#ffd97a" opacity=".9"><rect x="14" y="98" width="5" height="6"/><rect x="26" y="112" width="5" height="6"/><rect x="54" y="74" width="5" height="6"/><rect x="62" y="96" width="5" height="6"/><rect x="88" y="70" width="5" height="6"/><rect x="88" y="98" width="5" height="6"/><rect x="238" y="108" width="5" height="6"/><rect x="270" y="88" width="5" height="6"/><rect x="278" y="112" width="5" height="6"/><rect x="300" y="118" width="5" height="6"/></g>
        ${palm(212, 172, .85, 6)}<rect y="166" width="${W}" height="40" fill="#6d5a72"/>
        <g transform="translate(58,170)"><circle cx="-14" cy="-6" r="7" fill="#222"/><circle cx="16" cy="-6" r="7" fill="#222"/><path d="M-14,-6 h14 l8,-14 h8 l2,14" stroke="#e63946" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10,-18 h14" stroke="#333" stroke-width="5" stroke-linecap="round"/><path d="M14,-26 h8" stroke="#333" stroke-width="2.4" stroke-linecap="round"/></g>`
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#f4a261', shorts: true, legs: '#264653', shades: true, arm: 'wave', shoes: '#b5651d' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#fff3e0', skirt: true, legs: '#2a9d8f', hat: 'sun', shoes: '#b5651d' }));
    },
    mekong(o, cfg) {
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>${sun(60, 44, 18)}${cloud(230, 40, 1)}
        <path d="M0,118 q80,-16 160,-4 t160,-6 v30 h-320z" fill="#3f8f55"/>${palm(26, 150, .95, -6)}${palm(292, 148, 1, 8)}${palm(250, 140, .7, -4)}
        <rect y="132" width="${W}" height="70" fill="#8a9a5b"/><path d="M0,146 h320 M0,160 h320" stroke="#a3b36e" stroke-width="2" opacity=".6"/>
        <path d="M70,178 q90,26 180,0 l-10,16 q-80,16 -160,0z" fill="#7a4a21"/><path d="M70,178 q90,26 180,0" stroke="#5a3415" stroke-width="2" fill="none"/>`
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#e9c46a', shorts: true, legs: '#264653', hat: 'cone', arm: 'wave' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#e76f51', shorts: true, legs: '#f4f1de', hat: 'cone' }));
    },
    hue(o, cfg) {
      const gate = `<g transform="translate(160,172)"><rect x="-96" y="-58" width="192" height="58" fill="#7b2d26"/><g fill="#2b1512"><path d="M-14,0 v-30 a14,14 0 0 1 28,0 v30z"/><path d="M-62,0 v-24 a11,11 0 0 1 22,0 v24z"/><path d="M40,0 v-24 a11,11 0 0 1 22,0 v24z"/></g>
        <rect x="-70" y="-78" width="140" height="20" fill="#9c3d2e"/><path d="M-84,-78 q84,-16 168,0 l-8,6 h-152z" fill="#e9b949"/><rect x="-44" y="-98" width="88" height="16" fill="#9c3d2e"/><path d="M-58,-98 q58,-16 116,0 l-8,6 h-100z" fill="#e9b949"/><path d="M0,-112 v-18" stroke="#ddd" stroke-width="1.6"/><path d="M0,-130 h14 v9 h-14z" fill="#d62828"/></g>`;
      const sky = `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>`;
      if (o.fireworks) return sky + firework(58, 44, 26, '#ffd166') + firework(262, 38, 30, '#ff6b6b') + firework(206, 74, 16, '#7bdff2') + firework(108, 78, 14, '#b388eb') + gate + `<rect y="170" width="${W}" height="34" fill="#3b2a3f"/><text x="160" y="24" font-size="15" font-weight="800" text-anchor="middle" fill="#ffe9a8" font-family="system-ui,sans-serif">2027</text>`
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#264653', jacket: true, arm: 'wave', scarf: '#e9c46a' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#b5179e', arm: 'wave', scarf: '#f4f1de' }));
      return sky + rain() + gate + `<rect y="170" width="${W}" height="34" fill="#6b7a6b"/>` + umbrella(160, 62, '#e9c46a')
        + person(138, Object.assign({}, cfg.him, { side: 'left', top: '#3a6ea5', arm: 'down' }))
        + person(182, Object.assign({}, cfg.her, { side: 'right', top: '#e07a5f', arm: 'down' }));
    },
    hoian(o, cfg) {
      const cols = ['#e63946', '#f4a261', '#ffd166', '#06d6a0', '#ef476f', '#b388eb', '#f4a261', '#e63946'];
      let lan = `<path d="M-6,22 q83,34 166,4 t166,-6" stroke="#2b2b2b" stroke-width="1.2" fill="none"/>`;
      [[20, 34], [58, 44], [98, 46], [138, 40], [178, 30], [218, 28], [258, 26], [298, 24]].forEach((p, i) => { lan += `<path d="M${p[0]},${p[1] - 6} v6" stroke="#2b2b2b" stroke-width="1"/><ellipse cx="${p[0]}" cy="${p[1] + 8}" rx="8" ry="10" fill="${cols[i]}"/><ellipse cx="${p[0]}" cy="${p[1] + 8}" rx="3" ry="10" fill="#fff" opacity=".22"/><path d="M${p[0]},${p[1] + 18} v6" stroke="${cols[i]}" stroke-width="1.6"/>`; });
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/><circle cx="276" cy="80" r="11" fill="#fdf6d8"/>
        <g><rect x="0" y="96" width="76" height="80" fill="#e9b949"/><path d="M-6,98 l44,-22 l44,22z" fill="#6b3f2a"/><rect x="84" y="108" width="62" height="68" fill="#f0c75e"/><path d="M78,110 l37,-18 l37,18z" fill="#5a3422"/><rect x="176" y="104" width="70" height="72" fill="#e9b949"/><path d="M170,106 l41,-20 l41,20z" fill="#6b3f2a"/><rect x="254" y="112" width="70" height="64" fill="#f0c75e"/><path d="M248,114 l38,-18 l38,18z" fill="#5a3422"/>
        <g fill="#3a5a40"><rect x="14" y="120" width="14" height="22"/><rect x="46" y="120" width="14" height="22"/><rect x="100" y="128" width="14" height="22"/><rect x="194" y="124" width="14" height="22"/><rect x="222" y="124" width="14" height="22"/><rect x="272" y="130" width="14" height="22"/></g></g>
        <rect y="170" width="${W}" height="34" fill="#4a3b52"/>${lan}`
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#e9c46a', arm: 'down' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#2a9d8f', skirt: true, legs: '#f4f1de', arm: 'wave' }));
    },
    beach(o, cfg) {
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>${sun(256, 44, 20)}${cloud(70, 40, 1.1)}
        <rect y="108" width="${W}" height="48" fill="#2a9db5"/><path d="M0,120 q20,-5 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" stroke="#bfeaf2" stroke-width="2" fill="none"/><path d="M0,138 q20,-5 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0" stroke="#bfeaf2" stroke-width="2" fill="none" opacity=".7"/>
        <path d="M0,152 q160,-14 320,0 v52 h-320z" fill="#f2dfae"/>${palm(40, 176, 1.15, -10)}
        <g transform="translate(270,172)"><path d="M0,0 v-62" stroke="#7a5a3a" stroke-width="2.4"/><path d="M-34,-58 a34,24 0 0 1 68,0z" fill="#e63946"/><path d="M-12,-58 a12,24 0 0 1 24,0z" fill="#fff"/><rect x="-26" y="-6" width="40" height="6" rx="3" fill="#06d6a0"/></g>`
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#48cae4', shorts: true, legs: '#e76f51', shades: true, arm: 'wave', shoes: '#f2dfae', stripe: true }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#ffb4a2', shorts: true, legs: '#fff', hat: 'sun', shoes: '#f2dfae' }));
    },
    hanoi(o, cfg) {
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>${cloud(70, 36, 1.4, .55)}${cloud(240, 50, 1.2, .5)}
        <g fill="#5d7a66"><ellipse cx="30" cy="112" rx="40" ry="22"/><ellipse cx="292" cy="110" rx="46" ry="24"/><ellipse cx="96" cy="118" rx="26" ry="14"/></g>
        <rect y="118" width="${W}" height="50" fill="#7fa3a8"/><path d="M0,134 h320 M0,150 h320" stroke="#a7c4c6" stroke-width="1.6" opacity=".6"/>
        <g transform="translate(232,122)"><ellipse cx="0" cy="4" rx="26" ry="6" fill="#4f6b58"/><rect x="-9" y="-26" width="18" height="28" fill="#c9c1ad"/><rect x="-6" y="-38" width="12" height="12" fill="#b9b09a"/><path d="M-12,-26 h24 l-4,-5 h-16z M-9,-38 h18 l-3,-5 h-12z" fill="#7a6a55"/><rect x="-3" y="-16" width="6" height="10" fill="#4b4336"/></g>
        <path d="M20,132 q50,-26 100,0" stroke="#d62828" stroke-width="5" fill="none"/><path d="M28,128 v10 M48,119 v14 M70,116 v16 M92,119 v14 M112,128 v10" stroke="#d62828" stroke-width="2.4"/>
        <rect y="166" width="${W}" height="38" fill="#8c8f86"/>`
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#3d405b', jacket: true, scarf: '#e07a5f', arm: 'down' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#81b29a', jacket: true, scarf: '#f2cc8f', arm: 'wave', hat: 'beanie', hatColor: '#e07a5f' }));
    },
    halong(o, cfg) {
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>
        <g fill="#8fb3ad" opacity=".75"><path d="M10,132 q4,-64 26,-70 q22,8 24,70z"/><path d="M118,132 q2,-44 18,-50 q18,6 20,50z"/><path d="M262,132 q6,-76 30,-82 q24,10 26,82z"/></g>
        <g fill="#4f7f78"><path d="M48,136 q6,-82 32,-90 q24,10 30,90z"/><path d="M196,136 q4,-56 24,-64 q22,8 26,64z"/><path d="M-10,136 q4,-36 18,-40 q16,6 18,40z"/></g>
        <rect y="128" width="${W}" height="44" fill="#5fa8a0"/><path d="M0,142 h320 M0,156 h320" stroke="#a9d6cf" stroke-width="1.6" opacity=".6"/>
        <g transform="translate(258,140) scale(.8)"><path d="M-30,0 h60 l-8,12 h-44z" fill="#6b3f2a"/><path d="M-6,0 v-44" stroke="#4a2c1d" stroke-width="2"/><path d="M-4,-44 q30,10 26,40 h-26z" fill="#e76f51"/><path d="M-8,-36 q-22,8 -18,32 h18z" fill="#f4a261"/></g>
        <rect y="168" width="${W}" height="36" fill="#9c6b3f"/><path d="M0,168 h320" stroke="#6b4423" stroke-width="3"/><path d="M0,146 h320" stroke="#e8e0cf" stroke-width="2.4"/><path d="M12,146 v22 M62,146 v22 M112,146 v22 M210,146 v22 M260,146 v22 M308,146 v22" stroke="#e8e0cf" stroke-width="2.4"/>`
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#e9c46a', jacket: true, scarf: '#264653', arm: 'wave' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#e63946', jacket: true, scarf: '#f4f1de', arm: 'down' }));
    },
    home(o, cfg) {
      return `<rect width="${W}" height="${H}" fill="url(#sky${o.u})"/>${snow()}
        <g fill="#33506f"><rect x="0" y="118" width="46" height="60"/><rect x="40" y="104" width="34" height="70"/><path d="M84,174 v-58 l10,-34 l10,34 v58z"/><rect x="230" y="110" width="40" height="64"/><rect x="266" y="126" width="60" height="50"/></g>
        <path d="M0,166 q160,-12 320,0 v40 h-320z" fill="#eef4f9"/><text x="160" y="52" font-size="26" text-anchor="middle">❤️</text>`
        + suitcase(111, '#e76f51', false) + suitcase(209, '#3d8fb5', false)
        + person(136, Object.assign({}, cfg.him, { side: 'left', top: '#2f6f4f', jacket: true, scarf: '#e9c46a', arm: 'bag', hat: 'cone' }))
        + person(184, Object.assign({}, cfg.her, { side: 'right', top: '#c44536', jacket: true, scarf: '#f4f1de', arm: 'bag', hat: 'cone' }));
    }
  };
  const SKY = { pack: ['#1f3a5c', '#5f86ad'], fly: ['#6ec3f4', '#d6f0ff'], hcmc: ['#ff9e6d', '#ffd9a0'], mekong: ['#8fd3f4', '#e3f6d8'], hue: ['#6b7f99', '#b9c6d3'], hueNye: ['#16163a', '#3b2a5c'], hoian: ['#1d2a5a', '#5a3d7a'], beach: ['#56c1ee', '#d4f1fb'], hanoi: ['#9aa9b5', '#cfd8dc'], halong: ['#b7d3d0', '#e4efec'], home: ['#6d93b8', '#cfe1ef'] };

  window.cartoon = function (scene, opts) {
    const o = Object.assign({ u: ++uid }, opts || {});
    const cfg = { him: Object.assign({ hair: '#2b2019', beard: true, skin: '#e6b890' }, (o.looks || {}).him), her: Object.assign({ hair: '#b5773c', long: true, skin: '#f6d2b4' }, (o.looks || {}).her) };
    if (!SCENES[scene]) scene = 'pack';
    const sky = SKY[scene === 'hue' && o.fireworks ? 'hueNye' : scene];
    return `<svg class="cartoon" viewBox="0 0 ${W} ${H}" role="img" aria-label="${(o.label || 'A cartoon of the two of us').replace(/"/g, '&quot;')}" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="sky${o.u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><clipPath id="clip${o.u}"><rect width="${W}" height="${H}" rx="20"/></clipPath></defs>
      <g clip-path="url(#clip${o.u})">${SCENES[scene](o, cfg)}</g></svg>`;
  };
  window.cartoon.scenes = Object.keys(SCENES);
})();
