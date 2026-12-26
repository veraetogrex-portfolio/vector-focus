// VECTOR Focus · Weekday app limit — zero dependencies.
// One formula drives every number: on the days the limit covers, Stream gets min(recorded, limit); the other apps stay as recorded.
;(() => {
  'use strict';
  const STREAM = [65, 55, 70, 50, 60, 65, 55], OTHERS = 120, SCALE = 240;   // minutes, Mon–Sun; the chart runs 0–4 h
  const RECORDED = STREAM.map(m => m + OTHERS);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const project = ({ limit, weekdays }) => STREAM.map((m, d) => OTHERS + (limit && !(weekdays && d > 4) ? Math.min(m, limit) : m));
  const time = m => { m = Math.round(m); const h = Math.floor(m / 60); return !h ? `${m} m` : m % 60 ? `${h} h ${m % 60} m` : `${h} h`; };

  const mount = root => {
    const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];
    const app = q('.fx-app'), body = q('.fx-body'), veil = q('.fx-veil'), sheet = q('.fx-sheet'), paper = q('.fx-paper'), row = q('[data-app=stream]'), head = q('.fx-in>header'), out = q('.fx-out');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let saved = { limit: null, weekdays: false }, draft = { ...saved }, open = false, closing = false, saving = false, back = null;

    // tweens: one per key, a new one starts from the value on screen
    const live = new Map();
    let raf = 0;
    const step = now => { for (const [k, t] of live) { const p = Math.min(1, Math.max(0, (now - t.t0) / t.ms)); t.fn(t.ease(p)); if (p === 1) { live.delete(k); t.done && t.done(); } } };
    const loop = now => { step(now); raf = live.size && !api.manual ? requestAnimationFrame(loop) : 0; };
    const out3 = p => 1 - (1 - p) ** 3, io = p => p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
    const tween = (key, ms, fn, { ease = out3, delay = 0, done } = {}) => {
      if (calm) { fn(1); done && done(); return; }
      live.set(key, { t0: performance.now() + delay, ms, fn, ease, done });
      if (!raf && !api.manual) raf = requestAnimationFrame(loop);
    };

    // what is on screen now, in minutes; while bars grow from zero the difference is not counted from them
    const fixed = {};
    const shown = { out: RECORDED.slice(), draft: RECORDED.slice(), rec: sum(RECORDED), avg: sum(RECORDED) / 7 };
    const paint = k => {
      const a = shown[k], total = sum(a), less = k in fixed ? fixed[k] : Math.max(0, sum(RECORDED) - total);
      qa(`[data-bars=${k}] li`).forEach((li, d) => { li.style.setProperty('--v', (a[d] / SCALE).toFixed(4)); li.style.setProperty('--r', RECORDED[d] / SCALE); li.lastElementChild.textContent = time(a[d]); });
      q(`[data-num=${k}]`).textContent = time(total);
      const l = q(`[data-less=${k}]`); l.textContent = Math.round(less) ? `${time(less)} less` : 'No change'; l.classList.toggle('is-zero', !Math.round(less));
      if (k !== 'out') return;
      q('[data-num=pro]').textContent = time(total); q('[data-num=off]').textContent = time(less);
      qa('[data-mini=pro] i').forEach((i, d) => i.style.setProperty('--v', (a[d] / 200).toFixed(4)));
      qa('.fx-dots i').forEach((i, d) => i.classList.toggle('on', !('out' in fixed) && RECORDED[d] - a[d] > 2));
    };
    const facts = () => {
      q('[data-num=rec]').textContent = time(shown.rec); q('[data-num=avg]').textContent = time(shown.avg);
      qa('[data-mini=rec] i').forEach((i, d) => i.style.setProperty('--v', (RECORDED[d] / 200 * shown.rec / sum(RECORDED)).toFixed(4)));
    };
    const flow = (k, to, { ms = 420, lag = 45, delay = 0, order = d => d } = {}) => to.forEach((v, d) => {
      const from = shown[k][d];
      if (Math.abs(from - v) < .01) { live.delete(k + d); return; }
      tween(k + d, ms, p => { shown[k][d] = from + (v - from) * p; paint(k); }, { ease: io, delay: delay + order(d) * lag });
    });

    const label = s => s.limit ? `${s.limit} min/day · ${s.weekdays ? 'Mon–Fri' : 'Every day'}` : 'No limit';
    const marks = () => {
      q('[data-status]').textContent = label(saved);
      q('[data-main]').textContent = saved.limit ? 'Edit limit' : 'Set limit';
      row.classList.toggle('is-free', !saved.limit);
      qa('[data-limit]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.limit === draft.limit)));
      q('[data-weekdays]').setAttribute('aria-checked', String(draft.weekdays));
      q('[data-days]').textContent = draft.weekdays ? 'Mon–Fri' : 'Every day';
    };

    // the sheet's paper is one rectangle that travels between the row and its own place
    const rowBox = () => { const a = row.getBoundingClientRect(), b = sheet.getBoundingClientRect(), k = b.width / sheet.offsetWidth; return [(a.left - b.left) / k, (a.top - b.top) / k, a.width / b.width, a.height / b.height]; };
    const lay = (box, p) => { const [x, y, w, h] = box, sx = w + (1 - w) * p, sy = h + (1 - h) * p; paper.style.transform = `translate(${x * (1 - p)}px,${y * (1 - p)}px) scale(${sx},${sy})`; paper.style.borderRadius = `${(14 + 14 * p) / sx}px / ${(14 + 14 * p) / sy}px`; head.style.translate = p === 1 ? '' : `${x * (1 - p)}px ${y * (1 - p)}px`; };
    const dim = p => { veil.style.opacity = .2 * p; body.style.filter = p ? `blur(${4 * p}px)` : ''; };
    const parts = () => [...sheet.querySelectorAll('.s')];
    const part = (el, p) => { el.style.opacity = p; el.style.transform = p === 1 ? '' : `translateY(${14 * (1 - p)}px)`; el.style.filter = p === 1 ? '' : `blur(${7 * (1 - p)}px)`; };

    const show = (from, T = api.T) => {
      if (open) return;
      live.delete('paper'); parts().forEach((_, i) => live.delete('s' + i));
      open = true; closing = saving = false; back = from || null;
      draft = { limit: saved.limit || 60, weekdays: saved.weekdays };
      shown.draft = T.grow ? RECORDED.map(() => 0) : project(draft);
      veil.hidden = sheet.hidden = false; body.inert = true;
      q('[data-save]').classList.remove('is-done');
      marks(); paint('draft');
      const box = rowBox();
      paper.style.opacity = 0;
      lay(box, 0); parts().forEach(el => part(el, 0));
      tween('paper', T.open, p => { lay(box, p); dim(p); paper.style.opacity = Math.min(1, p / .1); }, { ease: io });
      parts().forEach((el, i) => tween('s' + i, T.part, p => part(el, p), { delay: i ? T.fill + i * T.gap : T.open * .12 }));   // the title and the photo ride out of the row with the paper
      if (T.grow) { fixed.draft = sum(RECORDED) - sum(project(draft)); paint('draft'); flow('draft', project(draft), { ms: T.bar, lag: T.lag, delay: T.grow }); }
      sheet.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    };
    const hide = (T = api.T, then) => {
      if (!open || closing) return;
      closing = true;
      parts().forEach((el, i) => tween('s' + i, T.close * (i ? .45 : .3), p => part(el, 1 - p), { ease: io, delay: i ? 0 : T.close * .5 }));
      const box = rowBox();
      tween('paper', T.close, p => { lay(box, 1 - p); dim(1 - p); paper.style.opacity = p > .86 ? (1 - p) / .14 : 1; }, { ease: io, done: () => {
        veil.hidden = sheet.hidden = true; body.inert = false; open = closing = saving = false; body.style.filter = '';
        (back && back.isConnected ? back : q('[data-main]')).focus({ preventScroll: true });
        then && then();
      } });
    };
    // the change is handed over: sheet → row → outlook and the two forecast cards
    const settle = (T = api.T) => {
      row.style.setProperty('--ring', 1); out.style.setProperty('--ring', 1); out.style.setProperty('--draw', 0);
      flow('out', project(saved), { ms: T.bar, lag: T.lag / 2, delay: T.pass });
      tween('draw', T.draw, p => out.style.setProperty('--draw', p), { ease: io, delay: T.pass });
      tween('rowring', T.fade, p => row.style.setProperty('--ring', 1 - p), { delay: T.pass + T.draw });
      tween('outring', T.fade, p => out.style.setProperty('--ring', 1 - p), { delay: T.pass + T.draw + T.stay });
    };
    const save = (T = api.T) => {
      if (!open || closing || saving) return;
      const b = q('[data-save]');
      saving = true;   // from here the sheet closes by itself: no second save, no change, no cancel
      saved = { ...draft };
      tween('done', T.confirm, () => {}, { done: () => {
        b.classList.add('is-done');
        tween('hold', T.hold, () => {}, { done: () => { marks(); row.style.setProperty('--ring', 1); hide(T, () => settle(T)); } });
      } });
    };
    const change = patch => {
      if (!open || closing || saving) return;
      draft = { ...draft, ...patch }; marks(); delete fixed.draft;
      flow('draft', project(draft), { ms: api.T.bar, lag: api.T.lag, order: patch.weekdays === undefined ? d => d : d => Math.max(0, d - 5) });
    };

    qa('[data-open]').forEach(b => b.addEventListener('click', () => show(b)));
    qa('[data-limit]').forEach(b => b.addEventListener('click', () => change({ limit: +b.dataset.limit })));
    q('[data-weekdays]').addEventListener('click', () => change({ weekdays: !draft.weekdays }));
    q('[data-save]').addEventListener('click', () => save());
    q('[data-close]').addEventListener('click', () => { if (!saving) hide(); });
    veil.addEventListener('click', () => { if (!saving) hide(); });
    root.addEventListener('keydown', e => {
      if (!open) return;
      if (e.key === 'Escape' && !saving) hide();
      if (e.key !== 'Tab') return;
      const f = [...sheet.querySelectorAll('button')], i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    });
    q('input').addEventListener('input', e => {
      const t = e.target.value.trim().toLowerCase(); let n = 0;
      qa('.fx-row').forEach(r => { const on = r.textContent.toLowerCase().includes(t); r.hidden = !on; n += on; });
      q('.fx-none').hidden = n > 0;
    });

    // state without motion: reset, the canvas boards and the first frame of the reel
    const set = s => {
      live.clear(); delete fixed.out; delete fixed.draft; saved = { limit: null, weekdays: false, ...s }; draft = { ...saved }; open = closing = saving = false;
      veil.hidden = sheet.hidden = true; body.inert = false; body.style.filter = ''; paper.style.cssText = ''; parts().forEach(el => part(el, 1)); head.style.translate = '';
      row.style.setProperty('--ring', 0); out.style.setProperty('--ring', 0); out.style.setProperty('--draw', 0);
      q('[data-save]').classList.remove('is-done');
      shown.out = project(saved); shown.rec = sum(RECORDED); shown.avg = shown.rec / 7; marks(); facts(); paint('out'); paint('draft');
    };
    const api = {
      T: { open: 420, part: 260, fill: 220, gap: 45, bar: 420, lag: 45, close: 420, confirm: 80, hold: 420, pass: 0, draw: 520, stay: 500, fade: 600, grow: 0 },
      manual: false, fixed, step, set, show, hide, save, change, flow, tween, shown, paint, facts, project, RECORDED, get saved() { return saved; }, get open() { return open; },
    };
    root.app = api;
    set({});

    const fit = () => app.style.setProperty('--k', Math.min(innerWidth / 1440, innerHeight / 1000) * .92037);
    addEventListener('resize', fit); fit();
  };
  document.querySelectorAll('.fx[data-live]').forEach(mount);
})();
