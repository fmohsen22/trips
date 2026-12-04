/* Birthday surprise: fireworks on a canvas and "Happy Birthday" played as a little music box.
   The tune is made in the browser, so there is no sound file to load. */
(() => {
  'use strict';
  const N = { G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const C = [130.81, 164.81, 196.0], G = [98.0, 146.83, 196.0], F = [87.31, 130.81, 174.61];
  // [note, beats, chord that starts with this note]
  const TUNE = [
    ['G4', .75], ['G4', .25], ['A4', 1, C], ['G4', 1], ['C5', 1], ['B4', 2, G],
    ['G4', .75], ['G4', .25], ['A4', 1, G], ['G4', 1], ['D5', 1], ['C5', 2, C],
    ['G4', .75], ['G4', .25], ['G5', 1, C], ['E5', 1], ['C5', 1], ['B4', 1, F], ['A4', 2],
    ['F5', .75], ['F5', .25], ['E5', 1, C], ['C5', 1], ['D5', 1, G], ['C5', 3, C]];
  const BEAT = 0.52, RATE = 22050;
  let tuneUrl = null, live = null;

  function makeTune() {
    if (tuneUrl) return tuneUrl;
    const beats = TUNE.reduce((a, n) => a + n[1], 0), len = Math.ceil((beats * BEAT + 2.5) * RATE), buf = new Float32Array(len);
    const ring = (f, at, vol, decay, long) => {
      const s0 = Math.floor(at * RATE), n = Math.min(len - s0, Math.floor(long * RATE));
      for (let i = 0; i < n; i++) {
        const t = i / RATE, a = Math.min(1, t / 0.004) * Math.exp(-t * decay), w = 2 * Math.PI * f * t;
        buf[s0 + i] += vol * a * (Math.sin(w) + 0.35 * Math.exp(-t * 4) * Math.sin(2 * w) + 0.12 * Math.exp(-t * 7) * Math.sin(3 * w));
      }
    };
    let at = 0.05;
    TUNE.forEach(([n, b, ch]) => {
      ring(N[n], at, 0.5, 2.4, Math.max(1.6, b * BEAT + 1));
      ring(N[n] * 2, at, 0.1, 5, 0.8);
      if (ch) ch.forEach((f, i) => ring(f * 2, at + i * 0.03, 0.13, 1.5, 2.4));
      at += b * BEAT;
    });
    let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(buf[i]));
    const wav = new DataView(new ArrayBuffer(44 + len * 2)), str = (o, s) => { for (let i = 0; i < s.length; i++) wav.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); wav.setUint32(4, 36 + len * 2, true); str(8, 'WAVEfmt '); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true);
    wav.setUint32(24, RATE, true); wav.setUint32(28, RATE * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true); str(36, 'data'); wav.setUint32(40, len * 2, true);
    for (let i = 0; i < len; i++) wav.setInt16(44 + i * 2, Math.round(buf[i] / peak * 0.85 * 32767), true);
    tuneUrl = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
    return tuneUrl;
  }

  function stop() {
    if (!live) return;
    const p = live; live = null;
    cancelAnimationFrame(p.raf); clearTimeout(p.timer);
    try { p.audio.pause(); } catch (e) { /* nothing to stop */ }
    p.box.classList.add('bye'); setTimeout(() => p.box.remove(), 450);
  }

  window.party = function (text) {
    if (live) { stop(); return; }
    const box = document.createElement('div'); box.className = 'party'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', text || 'Happy birthday');
    box.innerHTML = '<canvas></canvas><div class="partymsg"><b></b><small>tap anywhere to close</small></div>';
    box.querySelector('b').textContent = text || 'Happy birthday!';
    document.body.appendChild(box);
    const cv = box.querySelector('canvas'), cx = cv.getContext('2d'); let W = 0, H = 0;
    const size = () => { const d = Math.min(window.devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
    size(); window.addEventListener('resize', size);
    const audio = new Audio(); let ending = false;
    try { audio.src = makeTune(); audio.play().catch(() => {}); } catch (e) { /* fireworks without music */ }
    const rockets = [], sparks = [], t0 = performance.now(); let next = 0, last = t0;
    const launch = () => { const x = W * (0.12 + Math.random() * 0.76); rockets.push({ x, y: H + 10, vx: (Math.random() - 0.5) * 1.2, vy: -(Math.sqrt(H) * (0.36 + Math.random() * 0.1)), hue: Math.random() * 360 }); };
    const burst = r => {
      const n = W < 600 ? 60 : 95, two = Math.random() < 0.4, pw = 2.2 + Math.random() * 2.6;
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = pw * (0.35 + Math.random() * 0.75); sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: 0.008 + Math.random() * 0.012, hue: two && i % 2 ? (r.hue + 150) % 360 : r.hue + Math.random() * 24 - 12 }); }
    };
    const frame = now => {
      if (!live) return;
      const k = Math.min(2.5, (now - last) / 16.7); last = now;
      cx.globalCompositeOperation = 'destination-out'; cx.fillStyle = 'rgba(0,0,0,' + Math.min(0.5, 0.16 * k) + ')'; cx.fillRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      if (now > next && !ending) { const many = now - t0 < 500 ? 3 : Math.random() < 0.25 ? 2 : 1; for (let i = 0; i < many; i++) launch(); next = now + 320 + Math.random() * 520; }
      for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.x += r.vx * k; r.y += r.vy * k; r.vy += 0.16 * k; cx.fillStyle = 'hsl(' + r.hue + ',100%,80%)'; cx.beginPath(); cx.arc(r.x, r.y, 2.2, 0, 7); cx.fill(); if (r.vy > -1.2) { burst(r); rockets.splice(i, 1); } }
      for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.x += s.vx * k; s.y += s.vy * k; s.vx *= 0.985; s.vy = s.vy * 0.985 + 0.035 * k; s.life -= s.fade * k; if (s.life <= 0) { sparks.splice(i, 1); continue; } cx.fillStyle = 'hsla(' + s.hue + ',100%,' + (55 + s.life * 25) + '%,' + s.life + ')'; cx.beginPath(); cx.arc(s.x, s.y, 1.2 + s.life * 1.5, 0, 7); cx.fill(); }
      live.raf = requestAnimationFrame(frame);
    };
    const finale = () => { if (!live || ending) return; for (let i = 0; i < 7; i++) setTimeout(() => live && launch(), i * 130); ending = true; live.timer = setTimeout(stop, 3600); };
    live = { box, audio, raf: 0, timer: setTimeout(finale, 16500) };
    audio.addEventListener('ended', finale);
    box.addEventListener('click', stop);
    live.raf = requestAnimationFrame(frame);
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  document.addEventListener('click', e => { const b = e.target.closest('.cheer'); if (b) window.party(b.dataset.msg); });
})();
