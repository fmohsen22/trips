/* Birthday surprise: fireworks on a canvas while birthday.mp3 plays "Happy Birthday". */
(() => {
  'use strict';
  // One shared player, so a second tap restarts the song instead of stacking two.
  let player = null, live = null;
  const song = () => { if (!player) { player = new Audio('birthday.mp3'); player.preload = 'auto'; } return player; };
  // Fetch the song quietly once the page is idle, so it starts at once on the tap.
  window.addEventListener('load', () => setTimeout(() => { if (!player && document.querySelector('.cheer')) song(); }, 2500));

  function stop() {
    if (!live) return;
    const p = live; live = null;
    cancelAnimationFrame(p.raf); clearTimeout(p.timer);
    try { p.audio.pause(); p.audio.onended = null; } catch (e) { /* nothing to stop */ }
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
    const audio = song(); let ending = false;
    try { audio.currentTime = 0; } catch (e) { /* not loaded yet: it starts from the beginning anyway */ }
    try { audio.volume = 1; const pl = audio.play(); if (pl && pl.catch) pl.catch(() => {}); } catch (e) { /* fireworks without music */ }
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
    live = { box, audio, raf: 0, timer: setTimeout(finale, 19000) };
    audio.onended = finale;
    box.addEventListener('click', stop);
    live.raf = requestAnimationFrame(frame);
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  document.addEventListener('click', e => { const b = e.target.closest('.cheer'); if (b) window.party(b.dataset.msg); });
})();
