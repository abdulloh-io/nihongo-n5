/* Mock test: 50 questions out of 200, checked at the end. */
(function () {
  'use strict';
  const U = window.N5UI, A = window.N5Audio, P = window.N5Practice;
  const { h, jp } = U;
  const t = (k, v) => window.N5_I18N.t(k, v);
  const L = (x) => window.N5_I18N.L(x);
  const T = window.N5_TESTS;
  const byId = Object.fromEntries(T.questions.map((q) => [q.id, q]));
  const PARTS = Object.keys(T.meta.draw);
  const PASS = 0.6;
  const RUN_KEY = 'nihongo-n5:run';
  let run = loadRun();           // attempt in progress: {ids, answers, started}
  let tick = 0;

  /* The attempt is kept while the tab is open: a browser may reload the page, or unload a tab in the background. */
  function loadRun() {
    try {
      const r = JSON.parse(sessionStorage.getItem(RUN_KEY));
      return r && r.ids.every((id) => byId[id]) ? r : null;
    } catch (e) { return null; }
  }
  function saveRun() {
    try { if (run) sessionStorage.setItem(RUN_KEY, JSON.stringify(run)); else sessionStorage.removeItem(RUN_KEY); } catch (e) { /* the attempt stays in memory */ }
  }

  /** Questions for one attempt: a fixed number from every part; both questions of a text stay together. */
  function drawStratified() {
    const out = [];
    PARTS.forEach((part) => {
      const need = T.meta.draw[part];
      const all = T.questions.filter((q) => q.part === part);
      if (part === 'reading') {
        const texts = U.shuffle([...new Set(all.map((q) => q.tag))]).slice(0, need / 2);
        texts.forEach((x) => out.push(...all.filter((q) => q.tag === x)));
      } else if (part === 'grammar') {
        // Sample distinct lessons first, then fill the remaining slots across the full 25-lesson sequence.
        const lessonOf = new Map();
        (window.N5_COURSE_V2.sectionMap || []).forEach((entry) => entry.sections.forEach((sec) => lessonOf.set(entry.source + '-' + sec, entry.lesson)));
        const byLesson = new Map(window.N5_COURSE_V2.lessons.map((lesson) => [lesson.id, []]));
        all.forEach((q) => { const lesson = lessonOf.get(q.tag.replace(/-s\d+$/, (s) => s)); if (byLesson.has(lesson)) byLesson.get(lesson).push(q); });
        const groups = U.shuffle([...byLesson.values()].map((g) => U.shuffle(g)).filter((g) => g.length));
        const got = groups.slice(0, need).map((g) => g[0]);
        got.push(...U.shuffle(groups.flatMap((g) => g.slice(1))).slice(0, need - got.length));
        out.push(...U.shuffle(got));
      } else if (part === 'kanji') {
        ['kanji-read', 'kanji-write'].forEach((tag) => out.push(...U.shuffle(all.filter((q) => q.tag === tag)).slice(0, need / 2)));
      } else out.push(...U.shuffle(all).slice(0, need));
    });
    return out;
  }
  const score = (ids, answers) => ids.filter((id) => answers[id] === byId[id].answer).length;

  const jpOptions = (q) => q.part === 'vocab' || q.part === 'kanji' || q.part === 'grammar';
  const optionNode = (q, v) => (jpOptions(q) ? jp(v) : h('span', null, L(v)));
  const insOf = (q) => (q.part === 'kanji' ? (q.type === 'read' ? 'insTestRead' : 'insTestWrite') : q.part === 'reading' ? 'insRead' : q.part === 'listening' ? 'insListen' : 'insGap');
  /** Translations of a question's options: Uzbek from the question, others by its id. */
  function whyOf(q) {
    if (!q.why) return null;
    const tr = window.N5_TEST_ITEM_TR[q.id];
    return U.lang() === 'uzb' ? q.why : tr[window.N5_I18N.code()].why;
  }

  function body(q, finished) {
    const out = [];
    if (q.audio) {
      const b = U.btn(t('listen'), { class: 'btn listen', tid: 'test-audio-btn', data: { audio: q.audio } }, 'play');
      b.addEventListener('click', () => A.play(q.audio, b));
      out.push(h('div', { class: 'listen-box' }, b));
    }
    if (q.promptJp) out.push(h('p', { class: 'q-sent' }, jp(q.promptJp)));
    if (q.prompt) out.push(h('p', { class: 'q-ask', tid: 'test-prompt' }, L(q.prompt)));
    if (finished && q.transcript) out.push(P.transcript(q));
    return out;
  }
  function card(q, n, answers, finished) {
    const mine = answers[q.id];
    const ok = mine === q.answer;
    const why = finished ? whyOf(q) : null;
    const box = h('article', { class: 'tcard panel' + (finished ? (ok ? ' ok' : ' bad') : ''), id: 'tq-' + n, tid: 'test-card', data: { qid: q.id } },
      h('p', { class: 'tcard-no' }, h('b', null, n), ' ', h('span', null, t(insOf(q))), finished ? h('span', { class: 'verdict' }, U.icon(ok ? 'check' : 'cross'), t(ok ? 'correct' : mine === undefined ? 'skipped' : 'incorrect')) : null),
      body(q, finished));
    box.append(h('div', { class: 'opts', role: 'group' }, q.options.map((v, i) => {
      const cls = ['opt'];
      if (mine === v) cls.push('selected');
      if (finished) cls.push(v === q.answer ? 'right' : mine === v ? 'wrong' : 'dim');
      const b = h('button', { type: 'button', class: cls.join(' '), tid: 'test-opt', data: { value: v }, 'aria-pressed': String(mine === v), disabled: finished, on: { click: () => choose(q.id, v, box) } }, optionNode(q, v),
        why && why[i] && q.part === 'vocab' ? h('span', { class: 'opt-why' }, why[i]) : null);
      if (finished && (v === q.answer || mine === v)) b.append(U.icon(v === q.answer ? 'check' : 'cross'));
      return b;
    })));
    if (finished) {
      const right = q.options.indexOf(q.answer);
      const notes = h('div', { class: 'explain', tid: 'test-explain' },
        q.full ? h('p', null, jp(q.full)) : null, q.key && q.part === 'reading' ? h('p', null, h('span', { class: 'lbl' }, t('inText')), ' ', jp(q.key)) : null,
        q.part === 'kanji' && why ? h('p', null, U.mixed(why[right])) : null, q.after ? h('p', { class: 'muted' }, L(q.after)) : null);
      if (notes.childNodes.length) box.append(notes);
    }
    return box;
  }
  function choose(id, value, box) {
    if (!run) return;
    run.answers[id] = value;
    saveRun();
    box.querySelectorAll('.opt').forEach((b) => { const on = b.dataset.value === value; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', String(on)); });
    status();
  }
  function status() {
    const n = Object.keys(run.answers).length;
    const c = document.querySelector('[data-testid="test-answered"]');
    if (c) c.textContent = t('answeredOf', { n, total: run.ids.length });
    const m = document.querySelector('.test-bar .meter i');
    if (m) m.style.width = 100 * n / run.ids.length + '%';
  }

  function lessonForQuestion(q) {
    const map = new Map();
    (window.N5_COURSE_V2.sectionMap || []).forEach((entry) => entry.sections.forEach((sec) => map.set(entry.source + '-' + sec, Number(entry.lesson.replace('l','')))));
    const tag = q.tag || '';
    return map.get(tag) || 0;
  }
  function drawConfigured(variant, from, to) {
    const original = Math.random;
    let seed = (Number(variant) * 2654435761) >>> 0;
    Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    let qs;
    try {
      qs = drawStratified();
      if (from && to) {
        const selected = U.shuffle(T.questions.filter(q => q.part === 'grammar' && lessonForQuestion(q) >= from && lessonForQuestion(q) <= to));
        const replacement = selected.slice(0, Math.min(18, selected.length));
        qs = qs.filter(q => q.part !== 'grammar').concat(replacement);
      }
    } finally { Math.random = original; }
    return qs;
  }
  function start(variant, from, to) {
    const ids = drawConfigured(variant || 1, from, to).map((q) => q.id);
    run = { ids, answers: {}, started: Date.now(), variant:variant || 1, from:from || null, to:to || null };
    saveRun();
    window.N5App.go('test', { step: 'run' });
  }
  async function finish(ask) {
    const left = run.ids.length - Object.keys(run.answers).length;
    if (ask !== false && !(await U.confirmBox('finishTitle', left ? 'finishLeft' : 'finishAll', 'finish', { n: left }))) return;
    if (!run) return;
    const s = U.loadState();
    const good = score(run.ids, run.answers);
    s.test1Last = { ids: run.ids, answers: run.answers, score: good, time: Math.round((Date.now() - run.started) / 1000), date: U.today(), from:run.from, to:run.to, variant:run.variant };
    if (!run.from) s.test1Best = Math.max(s.test1Best, good);
    s.test1Runs += 1;
    s.xp += good * 5;
    U.saveState();
    document.dispatchEvent(new CustomEvent('n5:progress'));
    run = null;
    saveRun();
    A.stop();
    window.N5App.go('test', { step: 'result' });
  }

  function intro(host) {
    const s = U.loadState();
    let variant = 1, from = 0, to = 0;
    const variants = h('div', { class: 'variant-grid', role: 'group', 'aria-label': t('examVariants') });
    for (let n = 1; n <= 20; n += 1) { const label=t('variantN',{n}); variants.append(U.btn(String(n), { class: 'btn variant-btn' + (n === variant ? ' primary' : ''), title: label, 'aria-label': label, tid: 'exam-variant-' + n, on: { click: (e) => { variant = n; variants.querySelectorAll('button').forEach(b => b.classList.remove('primary')); e.currentTarget.classList.add('primary'); } } })); }
    const fromSel = h('select', { class: 'inp', tid: 'exam-from', on: { change: e => { from = Number(e.target.value); if (to && to < from) { to=from; toSel.value=String(to); } } } }, Array.from({length:25},(_,i)=>h('option',{value:i+1},String(i+1))));
    const toSel = h('select', { class: 'inp', tid: 'exam-to', on: { change: e => { to = Number(e.target.value); if (from && to < from) { from=to; fromSel.value=String(from); } } } }, Array.from({length:25},(_,i)=>h('option',{value:i+1},String(i+1))));
    const startFull = () => start(variant);
    const startRange = () => start(variant, from || 1, to || 25);
    host.append(window.N5App.head('navTest', 'testLead'), h('div', { class: 'setup panel test-intro' }, U.art('exam', 'tall'), h('div', { class: 'setup-form' },
      h('h2', null, t('testHow')), h('ul', { class: 'how' }, t('test1HowList').map((x) => h('li', null, x))),
      h('p', { class: 'muted' }, h('a', { href: 'https://www.jlpt.jp/e/samples/sampleindex.html', target: '_blank', rel: 'noopener' }, t('testOfficialLink'))),
      h('h3', null, t('examVariants')), variants,
      h('div', { class: 'row' }, U.btn(t('startVariant', { n: variant }), { class: 'btn primary', tid: 'test-start', on: { click: () => (run ? window.N5App.go('test', { step: 'run' }) : startFull()) } }),
        run ? U.btn(t('testResume'), { class: 'btn', tid: 'test-resume', on: { click: () => window.N5App.go('test', { step:'run' }) } }) : null,
        s.test1Last ? U.btn(t('testLastResult'), { class: 'btn', tid: 'test-last', on: { click: () => window.N5App.go('test', { step: 'result' }) } }) : null)),
      h('section',{class:'lesson-range panel'},h('h3',null,t('examByLessons')),h('p',{class:'muted'},t('examByLessonsHelp')),
        U.field(t('fromLesson'),fromSel),U.field(t('toLesson'),toSel),U.btn(t('startLessonRange'),{class:'btn',tid:'test-range-start',on:{click:startRange}}))),
    h('dl', { class: 'facts' }, h('div', { class: 'panel' }, h('dt', null, t('bestScore')), h('dd', { tid: 'test-best' }, s.test1Runs ? s.test1Best + ' / 50' : '–')), h('div', { class: 'panel' }, h('dt', null, t('attempts')), h('dd', null, s.test1Runs)), h('div', { class: 'panel' }, h('dt', null, t('inBank')), h('dd', null, T.questions.length))));
  }

  function runPage(host) {
    const timer = h('span', { class: 'timer', tid: 'test-timer' });
    const show = () => { if (!timer.isConnected || !run) { clearInterval(tick); return; } timer.textContent = U.clock(Math.round((Date.now() - run.started) / 1000)); };
    host.append(h('div', { class: 'test-bar' }, h('span', { tid: 'test-answered' }), h('div', { class: 'meter' }, h('i')), timer, U.btn(t('finish'), { class: 'btn primary', tid: 'test-finish', on: { click: () => finish() } })));
    let part = null;
    let section = null;
    let text = null;
    const sectionOf = (p) => p === 'vocab' || p === 'kanji' ? 'sectionVocab' : p === 'grammar' || p === 'reading' ? 'sectionGrammarReading' : 'sectionListening';
    run.ids.forEach((id, i) => {
      const q = byId[id];
      if (sectionOf(q.part) !== section) { section = sectionOf(q.part); part = null; host.append(h('h2', { class: 'exam-section' }, t(section))); }
      if (q.part !== part) { part = q.part; host.append(h('h3', { class: 'part-title' }, t('part_' + part))); }
      if (q.passage && q.passage !== text) { text = q.passage; host.append(h('div', { class: 'passage panel' }, jp(q.passage))); }
      host.append(card(q, i + 1, run.answers, false));
    });
    host.append(h('div', { class: 'row center' }, U.btn(t('finish'), { class: 'btn primary', tid: 'test-finish-bottom', on: { click: () => finish() } })));
    status();
    clearInterval(tick);
    tick = setInterval(show, 1000);
    show();
  }

  function resultPage(host, p) {
    const last = U.loadState().test1Last;
    if (!last || last.ids.some((id) => !byId[id])) { intro(host); return; }
    const n = last.ids.length, part = last.score / n;
    const only = p.only === 'wrong';
    host.append(h('section', { class: 'summary', tid: 'test-result' }, h('div', { class: 'sum-top' }, U.art(part >= PASS ? 'cheer' : 'think', 'big'),
      h('div', { class: 'sum-text' }, h('h1', null, last.from ? t('rangeResultTitle') : t(part >= 0.9 ? 'testGreat' : part >= PASS ? 'testPassed' : 'testNotYet')),
        h('p', { class: 'sum-score', tid: 'test-score' }, h('b', null, last.score), ' / ' + n), h('p', { class: 'muted' }, t(last.from ? 'testTookRange' : 'testTook', { time: U.clock(last.time), best: U.loadState().test1Best })), 
        h('div', { class: 'row' }, U.btn(t('testAgain'), { class: 'btn primary', tid: 'test-again', on: { click: start } }), U.btn(t('back'), { class: 'btn quiet', on: { click: () => window.N5App.go('test', {}) } }))),
      !last.from && part >= PASS ? h('span', { class: 'stamp jp', lang: 'ja', 'aria-hidden': 'true' }, '合格') : null),
    h('ul', { class: 'by-part' }, PARTS.map((k) => {
      const ids = last.ids.filter((id) => byId[id].part === k), good = score(ids, last.answers);
      return h('li', null, h('span', null, t('part_' + k)), h('span', { class: 'meter thin' }, h('i', { style: 'width:' + 100 * good / ids.length + '%' })), h('b', null, good + ' / ' + ids.length));
    }))),
    h('div', { class: 'bar', tid: 'test-review' }, h('h2', null, t('review')), h('div', { class: 'seg', role: 'group' }, [['all', 'reviewAll', n], ['wrong', 'reviewWrong', n - last.score]].map(([k, key, x]) =>
      h('button', { type: 'button', class: 'seg-btn' + ((k === 'wrong') === only ? ' on' : ''), 'aria-pressed': String((k === 'wrong') === only), tid: 'review-' + k, on: { click: () => window.N5App.go('test', { step: 'result', only: k }, true) } }, t(key, { n: x }))))));
    let text = null;
    last.ids.forEach((id, i) => {
      const q = byId[id];
      if (only && last.answers[id] === q.answer) return;
      if (q.passage && q.passage !== text) { text = q.passage; host.append(h('div', { class: 'passage panel' }, jp(q.passage))); }
      host.append(card(q, i + 1, last.answers, true));
    });
    if (only && last.score === n) host.append(h('p', { class: 'empty' }, t('allRight')));
  }

  function render(host, p) {
    clearInterval(tick);
    if (p.step === 'run' && run) runPage(host);
    else if (p.step === 'result') resultPage(host, p);
    else { p.step = undefined; intro(host); }
  }
  window.N5TestView = { render, crumbs: (p) => [['navTest', 'test', {}], p.step === 'result' ? ['testResult'] : p.step === 'run' ? ['testRunning'] : null] };
  window.N5Test = { drawStratified, score, byId, get run() { return run; }, finish };
}());
