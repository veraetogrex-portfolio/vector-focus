// The demo of the reel: ?autoplay&once&clean plays 1260 frames at 60 fps and stops on the first frame's picture. The page itself does not need this file.
;(() => {
  'use strict';
  const q0 = new URLSearchParams(location.search);
  const root = document.querySelector('.fx[data-live]'), app = root.app;
  const board = q0.get('board');   // canvas boards: a state without motion
  if (board) {
    const B = { start: [{ limit: 30, weekdays: true }], report: [{}], limit: [{}, { limit: 60 }], thirty: [{}, { limit: 30 }], weekdays: [{}, { limit: 30, weekdays: true }], end: [{ limit: 30, weekdays: true }, null, 1] }[board];
    app.set(B[0]);
    if (B[1]) { app.T = Object.fromEntries(Object.keys(app.T).map(k => [k, k === 'grow' ? 0 : 1e-3])); app.manual = true; app.show(); app.step(performance.now() + 9e5); app.change(B[1]); app.step(performance.now() + 9e5); document.activeElement.blur(); }
    if (B[2]) { root.querySelector('[data-app=stream]').style.setProperty('--ring', 1); const o = root.querySelector('.fx-out'); o.style.setProperty('--ring', 1); o.style.setProperty('--draw', 1); }
    return;
  }
  if (!q0.has('autoplay')) return;
  const F = 1000 / 60, q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];
  const DONE = { limit: 30, weekdays: true };
  root.classList.add('is-reel');
  app.manual = true;
  app.T = { open: 42 * F, part: 22 * F, fill: 28 * F, gap: 8 * F, grow: 56 * F, bar: 42 * F, lag: 11 * F, confirm: 16 * F, hold: 36 * F, close: 72 * F, pass: 0, draw: 60 * F, stay: 50 * F, fade: 70 * F };
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), io = p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2, out = p => 1 - (1 - p) ** 3;

  // camera zoom by time (the keys of reel.json): the hand keeps its size on screen
  const CAM = [[0, 1], [.95, 1], [2.1, 1.8], [2.9, 1.7], [3.6, 1.7], [4.5, 1.62], [4.8, 1.75], [6.2, 1.5], [8.2, 1.7], [11.4, 1.8], [14.6, 1.76], [16.2, 1.46], [17.6, 1.46], [20, 1]];
  const zoom = t => { let i = 0; while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[i + 1] || a, p = b === a ? 0 : (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (p * p * (3 - 2 * p)); };

  // the hand: [from frame, to frame, target or point]
  const hand = q('.fx-cur'), cur = { x: 1010, y: 1420 };
  const mid = (sel, dx = 0, dy = 0) => { const r = q(sel).getBoundingClientRect(); return [r.x + r.width / 2 + dx, r.y + r.height / 2 + dy]; };
  const MOVES = [[226, 284, () => mid('[data-main]', 10, 5)], [290, 330, () => mid('[data-main]', 60, 60)], [404, 487, () => mid('[data-limit="30"]', 24, 9)], [500, 540, () => mid('[data-limit="30"]', 50, 44)],
    [586, 679, () => mid('.fx-sw', 6, 7)], [690, 730, () => mid('.fx-sw', 20, 46)], [752, 871, () => mid('[data-save]', 60, 9)], [936, 1010, () => [1240, 1420]]];
  let m = -1, a0 = null, a1 = null;
  const point = f => {
    const i = MOVES.findLastIndex(k => f >= k[0]);
    if (i !== m && i >= 0) { m = i; a0 = [cur.x, cur.y]; }
    if (i >= 0) { if (f <= MOVES[i][1]) a1 = MOVES[i][2](); const [s, e] = MOVES[i], p = io(cl((f - s) / (e - s))), bow = Math.sin(Math.PI * p) * .06; cur.x = a0[0] + (a1[0] - a0[0]) * p - (a1[1] - a0[1]) * bow; cur.y = a0[1] + (a1[1] - a0[1]) * p + (a1[0] - a0[0]) * bow; }
    hand.style.transform = `translate(${cur.x - 4}px,${cur.y - 3}px) scale(${1.45 / zoom(f / 60) * (down(f) ? .88 : 1)})`;
  };
  const CLICKS = [[288, '[data-main]'], [492, '[data-limit="30"]'], [684, '[data-weekdays]'], [876, '[data-save]']];
  const down = f => CLICKS.some(([c]) => f >= c - 4 && f < c + 4);

  // details: headings and frames stay, everything inside leaves and is put together again
  const nav = qa('.fx-nav-i'), kpi = ['rec', 'avg', 'pro', 'off'].map(k => qa(`[data-kpi=${k}] .d`)), rows = qa('.fx-row'), bars = qa('.fx-out li, .fx-out .fx-axis'), outTop = qa('.fx-out .fx-key, .fx-out .fx-sum .d'), dev = qa('.fx-dev .d');
  const IN = new Map();
  nav.forEach((e, i) => IN.set(e, 58 + i * 4)); kpi.forEach((g, i) => g.forEach((e, j) => IN.set(e, 112 + i * 17 + j * 4)));
  outTop.forEach((e, i) => IN.set(e, 172 + i * 4)); bars.forEach((e, i) => IN.set(e, 178 + i * 4)); dev.forEach((r, i) => (r.children.length ? [...r.children] : [r]).forEach((e, j) => IN.set(e, 190 + i * 8 + j * 2))); rows.forEach((r, i) => [...r.children].forEach((e, j) => IN.set(e, 196 + i * 9 + j * 3)));
  const shift = (el, p) => { const s = el.style; if (p >= 1) { s.opacity = s.transform = s.filter = ''; return; } s.opacity = p; s.transform = `translateY(${14 * (1 - p)}px)`; s.filter = `blur(${7 * (1 - p)}px)`; };
  const panel = q('.fx-app'), sum = app.RECORDED.reduce((x, y) => x + y, 0);
  const tilt = f => f <= 28 || f >= 132 ? 0 : f < 58 ? io((f - 28) / 30) : 1 - io((f - 58) / 74);
  const grow = (f, from, len) => out(cl((f - from) / len));

  const frame = f => {
    if (f < 28) return;
    const a = tilt(f);
    panel.style.transform = a ? `perspective(2600px) rotateY(${-9 * a}deg) rotateX(${2.5 * a}deg) scale(var(--k))` : '';
    if (f < 52) { const p = 1 - cl((f - 28) / 22); IN.forEach((_, el) => { el.style.opacity = p; el.style.filter = p < 1 ? `blur(${7 * (1 - p)}px)` : ''; }); return; }
    if (f >= 52 && !frame.base) { frame.base = true; app.set({}); app.fixed.out = 0; IN.forEach((_, el) => shift(el, 0)); }
    if (f <= 300) {
      IN.forEach((at, el) => shift(el, out(cl((f - at) / 22))));
      app.shown.rec = sum * grow(f, 116, 54); app.shown.avg = sum / 7 * grow(f, 133, 54); app.facts();
      app.RECORDED.forEach((v, d) => { app.shown.out[d] = v * grow(f, 150 + d * 5, 62); });
      if (f >= 250) delete app.fixed.out;
      app.paint('out');
      q('.fx-line').style.setProperty('--g', grow(f, 137, 60)); qa('.fx-meter').forEach((e, i) => e.style.setProperty('--g', grow(f, 204 + i * 10, 56)));
    }
    point(f);
    CLICKS.forEach(([c, sel]) => { q(sel).classList.toggle('is-down', f >= c - 4 && f < c + 4); });
    if (f === 1200) { app.set(DONE); hand.style.opacity = 0; }
  };

  app.set(DONE);
  hand.style.transform = 'translate(1010px,1420px)';
  document.fonts.load('500 31px "Geist Mono"');
  // the runner holds the clock while the page loads and shoots frame 0 after 100 ms; a 1 ms timer keeps the scene on the frame grid
  const t0 = performance.now() + 100;
  let last = -1;
  const timer = setInterval(() => {
    const now = performance.now(), f = Math.floor((now - t0) / F + .04);
    if (f < 0 || f === last) return;
    for (let i = last + 1; i <= f; i++) { frame(i); const c = CLICKS.find(k => k[0] === i); if (c) q(c[1]).click(); }
    last = f;
    if (f >= 300) app.step(t0 + f * F);
    else app.step(now);
    if (f >= 1262) clearInterval(timer);
  }, 1);
})();
