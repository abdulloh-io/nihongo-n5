/* Kanji: cards, table, details, writing board and practice. */
(function () {
  'use strict';
  const U = window.N5UI, A = window.N5Audio, P = window.N5Practice;
  const { h, jp } = U;
  const t = (k, v) => window.N5_I18N.t(k, v);
  const K = window.N5_KANJI;
  const byId = Object.fromEntries(K.map((k) => [k.id, k]));
  const LESSONS = [...new Set(K.map((k) => k.lesson))];
  const TABS = [['cards', 'tabCards'], ['table', 'tabTable'], ['write', 'tabWrite'], ['practice', 'tabPractice']];
  const MODES = ['kanji2uz', 'uz2kanji', 'on', 'kun', 'word', 'mixed'];

  /** Kanji too close in meaning to stand side by side in one question. */
  const TWINS = ['都京', '町京市', '研究', '林森', '語言話', '飯食米', '人者方', '工業事仕', '思考', '館堂', '試験', '勉学習'];
  const differ = (a, b) => !U.sameSense(a, b) && !TWINS.some((g) => g.includes(a.kanji) && g.includes(b.kanji));
  const bare = (s) => U.normJp(s.replace(/[.-]/g, ''));
  const readings = (k) => [...k.allOn, ...k.allKun, k.on, k.kun].filter(Boolean).map(bare);
  const square = (ch, cls) => h('span', { class: 'cell jp ' + (cls || ''), lang: 'ja' }, h('span', null, ch));
  const reading = (text, roma) => (text ? h('span', null, jp(text), h('span', { class: 'roma' }, roma)) : h('span', { class: 'muted' }, t('noReading')));
  const markCls = (id) => { const r = U.loadState().kanji[id]; return !r ? '' : r.e ? ' bad' : r.c ? ' good' : ''; };

  /* ---------- questions ---------- */
  function near(k, ok) {
    const pool = K.filter((x) => x !== k && differ(x, k) && ok(x)).map((x) => [Math.abs(x.lesson - k.lesson) + Math.abs(x.strokes - k.strokes) / 3 + Math.random() * 5, x]).sort((a, b) => a[0] - b[0]);
    return pool.map((x) => x[1]);
  }
  function takeDistinct(list, n, value, start) {
    const out = [], seen = new Set(start);
    for (const x of list) {
      const v = value(x);
      if (!v || seen.has(U.normJp(v))) continue;
      seen.add(U.normJp(v));
      out.push(x);
      if (out.length === n) break;
    }
    return out;
  }
  function info(k) {
    return h('div', { class: 'fb-kanji' }, square(k.kanji, 'mid'), h('div', null, h('p', null, h('b', null, U.meaning(k))),
      h('p', null, h('span', { class: 'lbl' }, t('onReading')), ' ', reading(k.on, k.onRomaji)), h('p', null, h('span', { class: 'lbl' }, t('kunReading')), ' ', reading(k.kun, k.kunRomaji)),
      k.words[0] ? h('p', null, jp(k.words[0].w), h('span', { class: 'word-kana jp', lang: 'ja' }, k.words[0].r), ' ', U.pick(k.words[0].uz, k.words[0].en, k.words[0].ru)) : null));
  }
  function question(k, mode) {
    const base = { id: k.id + ':' + mode, store: 'kanji', ref: k.id, mode, kind: 'mcq', answerNode: () => info(k), explain: (ok) => (ok ? info(k) : null), brief: () => jp(k.kanji, 'bad-kanji'), short: () => h('span', null, U.meaning(k)) };
    const big = () => h('div', { class: 'q-kanji' }, square(k.kanji, 'big'));
    if (mode === 'kanji2uz') {
      const opts = []; for (const x of near(k, () => true)) { if (opts.every((y) => differ(x, y))) opts.push(x); if (opts.length === 3) break; }
      return Object.assign(base, { ins: 'insKanjiMeaning', prompt: big, answer: k.id, options: U.shuffle([k, ...opts]).map((x) => x.id), optionNode: (id) => h('span', null, U.shortMeaning(byId[id])) });
    }
    if (mode === 'uz2kanji') {
      const opts = []; for (const x of near(k, () => true)) { if (opts.every((y) => differ(x, y))) opts.push(x); if (opts.length === 3) break; }
      return Object.assign(base, { ins: 'insKanjiPick', prompt: () => h('p', { class: 'q-mean' }, U.meaning(k)), answer: k.id, options: U.shuffle([k, ...opts]).map((x) => x.id), optionNode: (id) => jp(byId[id].kanji, 'opt-kanji') });
    }
    if (mode === 'on' || mode === 'kun') {
      const mine = readings(k);
      const opts = takeDistinct(near(k, (x) => x[mode] && !mine.includes(bare(x[mode]))), 3, (x) => x[mode], [U.normJp(k[mode])]).map((x) => x[mode]);
      return Object.assign(base, { ins: mode === 'on' ? 'insOn' : 'insKun', prompt: () => h('div', { class: 'q-kanji' }, square(k.kanji, 'big'), h('p', { class: 'muted' }, U.meaning(k))), answer: k[mode], options: U.shuffle([k[mode], ...opts]), optionNode: (v) => jp(v), answerNode: () => jp(k[mode]), short: () => jp(k[mode]), explain: () => info(k) });
    }
    const w = k.words[Math.floor(Math.random() * k.words.length)];
    const tail = /ます$/.test(w.r);
    const pool = U.shuffle(K.flatMap((x) => x.words)).filter((x) => x.w !== w.w && /ます$/.test(x.r) === tail && Math.abs(x.r.length - w.r.length) < 2);
    const more = pool.length > 6 ? pool : pool.concat(U.shuffle(K.flatMap((x) => x.words)).filter((x) => x.w !== w.w));
    const opts = takeDistinct(more, 3, (x) => x.r, [U.normJp(w.r)]).map((x) => x.r);
    return Object.assign(base, { ins: 'insWordReading', prompt: () => h('div', { class: 'q-word' }, jp(w.w, 'q-big'), h('p', { class: 'muted' }, U.pick(w.uz, w.en, w.ru))), answer: w.r, options: U.shuffle([w.r, ...opts]), optionNode: (v) => jp(v), answerNode: () => jp(w.r), short: () => jp(w.r), explain: () => info(k), brief: () => jp(w.w) });
  }
  const possible = (k, mode) => (mode === 'on' ? k.on !== '' : mode === 'kun' ? k.kun !== '' : mode === 'word' ? k.words.length > 0 : true);
  function buildSet(list, mode, count) {
    const items = P.choose(mode === 'mixed' ? list : list.filter((k) => possible(k, mode)), count, 'kanji', (k) => k.id);
    const order = MODES.slice(0, 5);
    return items.map((k, i) => {
      let m = mode;
      if (mode === 'mixed') for (let n = 0; n < 5; n += 1) { m = order[(i + n) % 5]; if (possible(k, m)) break; }
      return question(k, m);
    });
  }

  /* ---------- details ---------- */
  function openDetails(id) {
    let k = byId[id];
    U.modal({
      tid: 'kanji-modal',
      render: () => {
        const at = K.indexOf(k);
        const go = (d) => () => { k = K[at + d]; U.redrawModal(); };
        const extra = (list, main) => [...new Set(list.map((x) => x.replace(/^-|-$/g, '').replace('.', '·')))].filter((x) => bare(x.replace('·', '')) !== bare(main || '')).slice(0, 8);
        const moreOn = extra(k.allOn, k.on), moreKun = extra(k.allKun, k.kun);
        return {
          cls: 'kanji-card',
          title: U.meaning(k),
          body: [
            h('div', { class: 'kd' }, square(k.kanji, 'huge'),
              h('dl', { class: 'kd-list' },
                h('dt', null, t('onReading')), h('dd', null, reading(k.on, k.onRomaji), moreOn.length ? h('span', { class: 'also' }, t('alsoRead'), ' ', jp(moreOn.join('、'))) : null),
                h('dt', null, t('kunReading')), h('dd', null, reading(k.kun, k.kunRomaji), moreKun.length ? h('span', { class: 'also' }, t('alsoRead'), ' ', jp(moreKun.join('、'))) : null),
                h('dt', null, t('strokes')), h('dd', null, k.strokes),
                h('dt', null, t('lesson')), h('dd', null, k.lesson))),
            h('h3', null, t('examples')),
            h('ul', { class: 'kd-words' }, k.words.map((w) => h('li', null, h('span', { class: 'word' }, jp(w.w, 'word-main'), jp(w.r, 'word-kana')), h('span', { class: 'kd-mean' }, U.pick(w.uz, w.en, w.ru)), A.speakButton(w.r))))
          ],
          actions: [
            U.iconBtn('prev', t('previous'), { tid: 'kanji-prev', disabled: at === 0, on: { click: go(-1) } }), U.iconBtn('next', t('next'), { tid: 'kanji-next', disabled: at === K.length - 1, on: { click: go(1) } }),
            U.btn(t('writeThis'), { class: 'btn primary btn-ok', tid: 'kanji-write', on: { click: () => { U.closeModal(); window.N5App.go('kanji', { tab: 'write', lesson: k.lesson, id: k.id }); } } })]
        };
      }
    });
  }

  /* ---------- tabs ---------- */
  const lessonOptions = (cur, all) => U.options([...(all ? [['all', t('allLessons')]] : []), ...LESSONS.map((n) => [n, t('lessonN', { n })])], cur);
  const pickLesson = (p) => (p.lesson === 'all' ? 'all' : LESSONS.includes(Number(p.lesson)) ? Number(p.lesson) : 1);
  const lessonBar = (p, tab, all) => h('div', { class: 'bar' },
    h('select', { class: 'inp', tid: 'kanji-lesson', 'aria-label': t('lesson'), on: { change: (e) => window.N5App.go('kanji', { tab, lesson: e.target.value }) } }, lessonOptions(all ? pickLesson(p) : p.lesson, all)));
  const inLesson = (p) => K.filter((k) => pickLesson(p) === 'all' || k.lesson === pickLesson(p));

  function cardsTab(host, p) {
    const list = inLesson(p);
    const bar = lessonBar(p, 'cards', true);
    bar.append(h('span', { class: 'muted' }, t('kanjiHint')));
    host.append(bar, h('div', { class: 'kanji-grid' }, list.map((k) => h('button', { type: 'button', class: 'kcard' + markCls(k.id), tid: 'kanji-card', data: { id: k.id }, on: { click: () => openDetails(k.id) } }, square(k.kanji, 'fill'), h('span', { class: 'kcard-mean' }, U.shortMeaning(k))))));
  }
  function tableTab(host, p) {
    host.append(lessonBar(p, 'table', true), h('div', { class: 'tbl-wrap' }, h('table', { class: 'tbl', tid: 'kanji-table' },
      h('thead', null, h('tr', null, h('th', null, t('colKanji')), h('th', null, t('colMeaning')), h('th', null, t('onReading')), h('th', null, t('kunReading')), h('th', { class: 'num' }, t('strokes')), h('th', null, t('examples')))),
      h('tbody', null, inLesson(p).map((k) => h('tr', { class: 'click', tid: 'kanji-row', data: { id: k.id }, on: { click: () => openDetails(k.id) } },
        h('td', { class: 'td-kanji' }, h('button', { type: 'button', class: 'plain jp', lang: 'ja', 'aria-label': k.kanji + ' ' + U.meaning(k) }, k.kanji)), h('td', { class: 'meaning' }, U.meaning(k)), h('td', null, k.on ? jp(k.on) : '–'), h('td', null, k.kun ? jp(k.kun) : '–'), h('td', { class: 'num' }, k.strokes),
        h('td', { class: 'td-ex' }, k.words.slice(0, 2).map((w) => h('span', { class: 'ex' }, jp(w.w), ' ', h('span', { class: 'muted' }, U.pick(w.uz, w.en, w.ru)))))))))));
  }

  /* Writing board. Strokes are kept as lists of points from 0 to 1, so the size of the canvas may change. */
  function writeTab(host, p) {
    let k = byId[p.id] || K.find((x) => x.lesson === (pickLesson(p) === 'all' ? 1 : pickLesson(p)));
    p.id = k.id;
    p.lesson = k.lesson;
    if (p.ghost === undefined) p.ghost = true;
    if (p.grid === undefined) p.grid = true;
    p.strokes = p.strokes || [];
    const list = K.filter((x) => x.lesson === k.lesson);
    const canvas = h('canvas', { id: 'kanji-board', tid: 'kanji-board', width: 720, height: 720, 'aria-label': t('boardLabel', { kanji: k.kanji }), data: { strokes: '0' } });
    const ghost = h('span', { class: 'ghost jp', lang: 'ja', 'aria-hidden': 'true' }, k.kanji);
    const frame = h('div', { class: 'board' }, ghost, canvas);
    const counter = h('p', { class: 'stroke-count', tid: 'stroke-count' });
    const ctx = canvas.getContext('2d');
    let cur = null;
    const paint = () => {
      const size = canvas.width;
      ctx.clearRect(0, 0, size, size);
      ctx.strokeStyle = ctx.fillStyle = getComputedStyle(frame).color;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.042;
      p.strokes.concat(cur ? [cur] : []).forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(s[0][0] * size, s[0][1] * size);
        for (let i = 1; i < s.length - 1; i += 1) ctx.quadraticCurveTo(s[i][0] * size, s[i][1] * size, (s[i][0] + s[i + 1][0]) / 2 * size, (s[i][1] + s[i + 1][1]) / 2 * size);
        const e = s[s.length - 1];
        ctx.lineTo(e[0] * size + 0.01, e[1] * size);
        ctx.stroke();
      });
      canvas.dataset.strokes = String(p.strokes.length);
      counter.textContent = t('strokeCount', { n: p.strokes.length, total: k.strokes });
      counter.className = 'stroke-count' + (p.strokes.length === k.strokes ? ' good' : p.strokes.length > k.strokes ? ' bad' : '');
      host.querySelectorAll('[data-needs-strokes]').forEach((b) => { b.disabled = !p.strokes.length; });
      frame.classList.toggle('no-ghost', !p.ghost);
      frame.classList.toggle('no-grid', !p.grid);
    };
    const at = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    canvas.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); cur = [at(e)]; paint(); });
    canvas.addEventListener('pointermove', (e) => { if (!cur) return; (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach((x) => cur.push(at(x))); paint(); });
    const finish = () => { if (!cur) return; p.strokes.push(cur); cur = null; paint(); };
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);
    const show = (x) => window.N5App.go('kanji', { tab: 'write', lesson: x.lesson, id: x.id, ghost: p.ghost, grid: p.grid });
    const i = K.indexOf(k);
    const toggle = (key, ico, label, tid) => {
      const b = h('button', { type: 'button', class: 'chip' + (p[key] ? ' on' : ''), tid, 'aria-pressed': String(p[key]) }, U.icon(ico), h('span', null, label));
      b.addEventListener('click', () => { p[key] = !p[key]; b.classList.toggle('on', p[key]); b.setAttribute('aria-pressed', String(p[key])); paint(); });
      return b;
    };
    host.append(
      h('div', { class: 'bar' }, h('select', { class: 'inp', tid: 'write-lesson', 'aria-label': t('lesson'), on: { change: (e) => window.N5App.go('kanji', { tab: 'write', lesson: e.target.value, ghost: p.ghost, grid: p.grid }) } }, lessonOptions(k.lesson, false)),
        h('div', { class: 'strip', tid: 'write-strip' }, list.map((x) => h('button', { type: 'button', class: 'strip-k jp' + (x === k ? ' on' : ''), lang: 'ja', 'aria-label': x.kanji + ' ' + U.meaning(x), on: { click: () => show(x) } }, x.kanji)))),
      h('div', { class: 'write' },
        h('div', { class: 'write-left' }, frame,
          h('div', { class: 'row center' },
            U.btn(t('undo'), { class: 'btn', tid: 'board-undo', data: { needsStrokes: '1' }, on: { click: () => { p.strokes.pop(); paint(); } } }, 'undo'),
            U.btn(t('clear'), { class: 'btn', tid: 'board-clear', data: { needsStrokes: '1' }, on: { click: () => { p.strokes = []; paint(); } } }, 'trash')),
          h('div', { class: 'row center' }, toggle('ghost', 'ghost', t('ghost'), 'board-ghost'), toggle('grid', 'grid', t('grid'), 'board-grid'))),
        h('div', { class: 'write-info' }, h('h2', null, U.meaning(k)),
          h('p', null, h('span', { class: 'lbl' }, t('onReading')), ' ', reading(k.on, k.onRomaji)), h('p', null, h('span', { class: 'lbl' }, t('kunReading')), ' ', reading(k.kun, k.kunRomaji)),
          counter,
          h('ul', { class: 'kd-words' }, k.words.map((w) => h('li', null, h('span', { class: 'word' }, jp(w.w, 'word-main'), jp(w.r, 'word-kana')), h('span', { class: 'kd-mean' }, U.pick(w.uz, w.en, w.ru))))),
          h('p', { class: 'note', tid: 'board-note' }, t('boardNote')),
          h('div', { class: 'row' }, U.btn(t('previous'), { class: 'btn', tid: 'write-prev', disabled: i === 0, on: { click: () => show(K[i - 1]) } }), U.btn(t('nextKanji'), { class: 'btn primary', tid: 'write-next', disabled: i === K.length - 1, on: { click: () => show(K[i + 1]) } })))));
    paint();
  }

  function startPractice(c) {
    const pool = () => (c.source === 'errors' ? U.mistakes('kanji').map((id) => byId[id]).filter(Boolean) : K.filter((k) => k.lesson >= Math.min(c.from, c.to) && k.lesson <= Math.max(c.from, c.to)));
    const first = pool();
    const make = () => { const l = pool(); return buildSet(l.length ? l : first, c.mode, c.count); };
    const qs = make();
    if (!qs.length) { U.toast(t('nothingForMode')); return; }
    const params = { tab: 'practice', lesson: c.from || 1, setup: c };
    window.N5App.go('kanji', params);
    P.start({ owner: 'kanji', questions: qs, again: make, onClose: () => window.N5App.go('kanji', params) });
    window.N5App.redraw();
  }
  function practiceTab(host, p) {
    if (P.active('kanji')) { P.mount(host); return; }
    const l = pickLesson(p);
    const c = Object.assign({ source: p.source || 'lessons', from: l === 'all' ? 1 : l, to: l === 'all' ? LESSONS[LESSONS.length - 1] : l, mode: 'kanji2uz', count: 20 }, p.setup);
    const wrong = U.mistakes('kanji').length;
    if (c.source === 'errors' && !wrong) c.source = 'lessons';
    p.setup = c;
    const sel = (key, tid, list, num) => h('select', { class: 'inp', tid, on: { change: (e) => { c[key] = num ? Number(e.target.value) : e.target.value; if (key === 'source') window.N5App.redraw(); } } }, U.options(list, c[key]));
    host.append(h('div', { class: 'setup panel' }, U.art('write', 'mid'), h('div', { class: 'setup-form' }, h('h2', null, t('practiceSetup')),
      h('div', { class: 'fields' },
        U.field(t('whatToAsk'), sel('source', 'kanji-source', [['lessons', t('srcLessons')], ['errors', t('srcErrors', { n: wrong }), !wrong]])),
        c.source === 'lessons' ? [U.field(t('fromLesson'), sel('from', 'kanji-from', LESSONS.map((n) => [n, String(n)]), true)), U.field(t('toLesson'), sel('to', 'kanji-to', LESSONS.map((n) => [n, String(n)]), true))] : null,
        U.field(t('mode'), sel('mode', 'kanji-mode', MODES.map((m) => [m, t('kmode_' + m)]))),
        U.field(t('questions'), sel('count', 'kanji-count', [10, 20, 30, 50].map((n) => [n, String(n)]), true))),
      h('div', { class: 'row' }, U.btn(t('start'), { class: 'btn primary', tid: 'start-kanji-practice', on: { click: () => startPractice(c) } })))));
  }

  function render(host, p) {
    const tab = TABS.some(([x]) => x === p.tab) ? p.tab : 'cards';
    p.tab = tab;
    if (!(tab === 'practice' && P.active('kanji'))) host.append(window.N5App.head('navKanji', 'kanjiLead'), window.N5App.tabs('kanji', TABS, tab, { lesson: p.lesson || 1 }));
    const body = h('div', { class: 'tab-body' });
    host.append(body);
    ({ cards: cardsTab, table: tableTab, write: writeTab, practice: practiceTab })[tab](body, p);
  }
  window.N5KanjiView = { render, crumbs: (p) => [['navKanji', 'kanji', {}], p.tab && p.tab !== 'cards' ? [TABS.find(([x]) => x === p.tab)[1]] : null], question, buildSet, MODES };
}());
