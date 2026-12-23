/* Grammar: 25 sequenced lessons with study notes, examples, audio, reading, and cumulative practice. */
(function () {
  'use strict';
  const U = window.N5UI, A = window.N5Audio, P = window.N5Practice;
  const { h, jp, mixed } = U;
  const t = (k, v) => window.N5_I18N.t(k, v);
  const L = (x) => window.N5_I18N.L(x);
  const G = window.N5_GRAMMAR;
  const TABS = [['study', 'tabStudy'], ['dialogue', 'tabDialogue'], ['reading', 'tabReading'], ['practice', 'tabPractice']];
  const KINDS = ['mcq', 'fill', 'order', 'dialog', 'listening', 'read'];
  const ART = Object.fromEntries(G.map((tp, i) => [tp.id, ['talk', 'write', 'think', 'teacher', 'cheer'][i % 5]]));
  const FACES = { ボティル: 'botir', リー: 'lee', さくら: 'sakura', マリア: 'maria' };
  const byId = Object.fromEntries(G.flatMap((tp) => tp.exercises.map((e) => [e.id, e])));

  /* ---------- exercises ---------- */
  const sentence = (text, cls) => h('p', { class: 'q-sent' }, jp(text, cls));
  const hintLine = (key) => h('p', { class: 'q-hint', tid: 'quiz-hint' }, L(key));
  function rule(topic, sec, open) {
    const s = topic.sections.find((x) => x.id === sec);
    if (!s) return null;
    return h('details', { class: 'rule', open }, h('summary', null, h('span', { class: 'lbl' }, t('rule')), ' ', jp(L(s.jp)), ' · ', mixed(L(s.name))), h('p', null, mixed(L(s.text))));
  }
  const spoken = (text, audio, uz) => h('div', { class: 'fb-sent' }, audio ? A.button(audio) : A.speakButton(U.plain(text)), h('div', null, h('p', null, jp(text)), uz ? h('p', { class: 'muted' }, L(uz)) : null));

  /** Exercise from content/grammar.js in the form the engine understands. */
  function adapt(e, topic) {
    const q = { id: e.id, store: 'grammar', ref: e.id, kind: 'mcq', options: e.options, answer: e.answer };
    const jpOption = { optionNode: (v) => jp(v), answerNode: () => jp(e.answer) };
    const textOption = { optionNode: (v) => h('span', null, mixed(L(v))), answerNode: () => h('span', null, mixed(L(e.answer))) };
    const wrongRule = (ok) => rule(topic, e.sec, !ok);
    if (e.kind === 'mcq') {
      if (e.type === 'gap') return Object.assign(q, jpOption, { ins: 'insGap', prompt: () => [sentence(e.promptJp), hintLine(e.hint)], brief: () => jp(e.full), explain: (ok) => [spoken(e.full, e.audio, e.hint), wrongRule(ok)] });
      if (e.type === 'reply') return Object.assign(q, jpOption, { ins: 'insReply', prompt: () => sentence(e.promptJp), explain: () => h('p', { class: 'muted' }, L(e.after)) });
      if (e.type === 'read') {
        return Object.assign(q, textOption, {
          ins: 'insRead', prompt: () => [h('div', { class: 'passage' }, topic.reading.lines.map((l) => h('p', null, jp(l.jp)))), h('p', { class: 'q-ask' }, L(e.prompt))],
          brief: () => h('span', null, L(e.prompt)), explain: () => h('div', { class: 'muted small' }, topic.reading.lines.map((l) => h('p', null, L(l.uz))))
        });
      }
      if (e.type === 'meaning') return Object.assign(q, textOption, { ins: 'insSentenceMeaning', prompt: () => sentence(e.promptJp), explain: (ok) => [spoken(e.promptJp, e.audio), wrongRule(ok)] });
      if (e.type === 'judge') return Object.assign(q, {
        ins: 'insJudge',
        optionNode: (v) => h('span', null, t(v === 'yes' ? 'judgeYes' : 'judgeNo')),
        answerNode: () => h('span', null, t(e.answer === 'yes' ? 'judgeYes' : 'judgeNo')),
        prompt: () => [sentence(e.promptJp), h('p', { class: 'q-mean', tid: 'quiz-hint' }, L(e.statement))],
        explain: (ok) => [spoken(e.promptJp, e.audio, e.statement), wrongRule(ok)]
      });
      if (e.type === 'picture') return Object.assign(q, jpOption, {
        ins: 'insImage',
        prompt: () => [h('img', { class: 'quiz-picture', src: 'assets/art/' + e.image, alt: L(e.imageAlt), loading: 'lazy' }), sentence(e.promptJp)],
        explain: (ok) => [spoken(e.answer, e.audio), wrongRule(ok)]
      });
      return Object.assign(q, jpOption, { ins: 'insSentenceJp', prompt: () => h('p', { class: 'q-mean', tid: 'quiz-hint' }, L(e.hint)), answerNode: () => spoken(e.answer, e.audio), explain: (ok) => [ok ? spoken(e.answer, e.audio) : null, wrongRule(ok)] });
    }
    if (e.kind === 'fill') {
      return Object.assign(q, { kind: 'type', options: null, ins: e.ins || 'fillInstruction', prompt: () => [sentence(e.promptJp), hintLine(e.hint)], check: (s) => U.checkJp(s, e.accept), answerNode: () => jp(e.answer), brief: () => jp(e.full), explain: () => spoken(e.full, e.audio || null, e.hint) });
    }
    if (e.kind === 'order' || e.kind === 'dialog') {
      const lines = e.kind === 'dialog';
      const whole = () => (lines ? h('div', { class: 'fb-lines' }, e.chunks.map((c) => h('p', null, jp(c)))) : spoken(e.answer, e.audio));
      return Object.assign(q, {
        kind: 'order', lines, options: null, chunks: e.chunks, orders: e.orders, ins: lines ? 'insDialog' : 'insOrder', prompt: () => h('p', { class: 'q-mean', tid: 'quiz-hint' }, L(e.hint)), answerNode: whole, brief: () => h('span', null, L(e.hint)),
        explain: (ok) => (lines ? (ok ? whole() : null) : [ok ? whole() : null, e.orders.length > 1 ? h('p', { class: 'muted small' }, t('otherOrder')) : null, wrongRule(ok)])
      });
    }
    return Object.assign(q, textOption, {
      ins: e.type === 'sentence' ? 'insListenSentence' : 'insListen', audio: e.audio, transcript: e.transcript, key: e.key, prompt: e.prompt ? () => h('p', { class: 'q-ask' }, L(e.prompt)) : null,
      brief: () => (e.prompt ? h('span', null, L(e.prompt)) : jp(e.transcript[0][1])), explain: null
    });
  }

  const doneIn = (list) => { const s = U.loadState().grammar; return list.filter((e) => s[e.id] && s[e.id].c > 0).length; };

  /* ---------- pages ---------- */
  function listPage(host) {
    host.append(window.N5App.head('navGrammar', 'grammarLead'), h('div', { class: 'topics' }, G.map((tp, i) => {
      const n = doneIn(tp.exercises);
      return h('button', { type: 'button', class: 'topic', tid: 'topic-' + tp.id, on: { click: () => window.N5App.go('grammar', { topic: tp.id, tab: 'study' }) } },
        U.art(ART[tp.id], 'mid'),
        h('span', { class: 'topic-body' }, h('span', { class: 'topic-no' }, t('topicN', { n: i + 1 })), h('strong', null, L(tp.title)), h('span', { class: 'topic-lead' }, mixed(L(tp.lead))),
          h('span', { class: 'hc-prog' }, h('span', { class: 'meter thin' }, h('i', { style: 'width:' + 100 * n / tp.exercises.length + '%' })), h('span', { class: 'hc-num' }, t('exDone', { n, total: tp.exercises.length })))));
    })));
  }

  function studyTab(host, tp) {
    const depth = window.N5_GRAMMAR_DEPTH && window.N5_GRAMMAR_DEPTH[tp.id];
    host.append(h('div', { class: 'study' },
      h('nav', { class: 'toc', 'aria-label': t('inThisTopic') }, h('p', { class: 'toc-title' }, t('inThisTopic')), h('ol', null, tp.sections.map((s) => h('li', null, h('button', { type: 'button', class: 'toc-btn', on: { click: () => host.querySelector('#sec-' + s.id).scrollIntoView({ behavior: 'smooth', block: 'start' }) } }, jp(U.plain(L(s.jp))))))), h('p', { class: 'toc-note' }, t('letters'))),
      depth && window.N5_I18N.lang === 'rus' ? h('section', { class: 'deep-guide panel', tid: 'deep-guide' }, h('h2', null, t('deepGuideTitle')), h('h3', null, depth.title), depth.paragraphs.map((paragraph) => h('p', null, paragraph))) : null,
      h('div', { class: 'secs' }, tp.sections.map((s) => h('section', { class: 'sec panel', id: 'sec-' + s.id, tid: 'section' },
        h('h2', null, jp(L(s.jp), 'pattern')), h('p', { class: 'sec-name' }, mixed(L(s.name))), h('p', { class: 'sec-text' }, mixed(L(s.text))),
        s.table.length ? h('div', { class: 'tbl-wrap' }, h('table', { class: 'forms' }, h('tbody', null, s.table.map((r) => h('tr', null, r.map((c) => h('td', null, jp(L(c))))))))) : null,
        h('ul', { class: 'examples' }, s.items.map((i) => h('li', null, A.button(i.audio), h('div', null, h('p', { class: 'ex-jp' }, jp(i.jp)), h('p', { class: 'ex-tr' }, L(i.uz)))))))),
      h('section', { class: 'sec panel traps' }, h('h2', null, t('traps')), tp.traps.map((x) => h('div', { class: 'trap' }, h('p', { class: 'bad' }, U.icon('cross'), jp(x.bad)), h('p', { class: 'good' }, U.icon('check'), jp(x.good)), h('p', { class: 'muted' }, mixed(L(x.why)))))),
      h('div', { class: 'row' }, U.btn(t('toPractice'), { class: 'btn primary', tid: 'study-to-practice', on: { click: () => window.N5App.go('grammar', { topic: tp.id, tab: 'practice' }) } })))));
  }

  function trToggle(p) {
    const b = h('button', { type: 'button', class: 'chip' + (p.tr === false ? '' : ' on'), tid: 'toggle-translation', 'aria-pressed': String(p.tr !== false) }, t('translation'));
    b.addEventListener('click', () => { p.tr = p.tr === false; b.classList.toggle('on', p.tr !== false); b.setAttribute('aria-pressed', String(p.tr !== false)); b.closest('.media').classList.toggle('no-tr', p.tr === false); });
    return b;
  }
  function playAll(file, tid, text) {
    if (!file) return A.speakButton(text) || U.btn(t('playAll'), { class: 'btn primary', tid, disabled: true, title: t('noVoice') }, 'play');
    const b = U.btn(t('playAll'), { class: 'btn primary', tid, data: { audio: file } }, 'play');
    b.addEventListener('click', () => A.play(file, b));
    return b;
  }
  function dialogueTab(host, tp, p) {
    const sc = tp.scene;
    const lines = sc.exampleMode
      ? h('div', { class: 'reading', tid: 'dialogue' }, sc.lines.map((l) => h('div', { class: 'reading-line' }, l.audio ? A.button(l.audio) : null, h('p', { class: 'reading-jp' }, jp(l.jp)), h('p', { class: 'reading-uz' }, L(l.uz)))))
      : h('div', { class: 'dlg', tid: 'dialogue' }, sc.lines.map((l) => h('div', { class: 'dlg-line dlg-' + FACES[l.who] }, h('span', { class: 'dlg-who' }, h('b', null, t('name_' + FACES[l.who]))), h('div', { class: 'dlg-text' }, l.audio ? A.button(l.audio) : null, h('p', { class: 'dlg-jp' }, jp(l.jp)), h('p', { class: 'dlg-uz' }, L(l.uz))))));
    host.append(h('section', { class: 'panel media' + (p.tr === false ? ' no-tr' : '') }, h('div', { class: 'media-head' }, h('h2', null, L(sc.title)), h('div', { class: 'row' }, playAll(sc.audio, 'play-scene-btn', sc.lines.map((l) => U.plain(l.jp)).join('。')), sc.audio ? A.slowButton() : null, trToggle(p))), lines));
  }
  function readingTab(host, tp, p) {
    const r = tp.reading;
    host.append(h('section', { class: 'panel media' + (p.tr === false ? ' no-tr' : '') }, h('div', { class: 'media-head' }, h('h2', null, L(r.title)), h('div', { class: 'row' }, playAll(r.audio, 'reading-play', r.lines.map((l) => U.plain(l.jp)).join('。')), A.slowButton(), trToggle(p))),
      h('div', { class: 'reading', tid: 'reading' }, r.lines.map((l) => h('div', { class: 'reading-line' }, l.audio ? A.button(l.audio) : null, h('p', { class: 'reading-jp' }, jp(l.jp)), h('p', { class: 'reading-uz' }, L(l.uz)))))),
    h('div', { class: 'row' }, U.btn(t('readingQuestions'), { class: 'btn primary', tid: 'reading-questions', on: { click: () => startPractice(tp, { kind: 'read', count: 3 }) } })));
  }

  function poolOf(tp, kind) {
    if (kind === 'all') return tp.exercises;
    if (kind === 'read') return tp.exercises.filter((e) => e.type === 'read');
    return tp.exercises.filter((e) => e.kind === kind);
  }
  function startPractice(tp, c) {
    const make = () => {
      const list = poolOf(tp, c.kind);
      return (c.count >= list.length ? list.slice() : P.choose(list, c.count, 'grammar', (e) => e.id)).map((e) => adapt(e, tp));
    };
    const params = { topic: tp.id, tab: 'practice', setup: c.kind === 'read' ? undefined : c };
    window.N5App.go('grammar', params);
    P.start({ owner: 'grammar', questions: make(), again: c.kind === 'read' ? null : make, onClose: () => window.N5App.go('grammar', c.kind === 'read' ? { topic: tp.id, tab: 'reading' } : params) });
    window.N5App.redraw();
  }
  function practiceTab(host, tp, p) {
    if (P.active('grammar')) { P.mount(host); return; }
    const c = Object.assign({ kind: 'all', count: 30 }, p.setup);
    const availableKinds = KINDS.filter((k) => poolOf(tp, k).length > 0);
    p.setup = c;
    const start = U.btn(t('start'), { class: 'btn primary', tid: 'start-theme-practice', on: { click: () => startPractice(tp, c) } });
    host.append(
      h('div', { class: 'setup panel' }, U.art('read', 'mid'), h('div', { class: 'setup-form' }, h('h2', null, t('practiceSetup')),
        h('div', { class: 'fields' },
          U.field(t('kind'), h('select', { class: 'inp', tid: 'theme-practice-kind', on: { change: (e) => { c.kind = e.target.value; } } }, U.options([['all', t('kindAll')], ...availableKinds.map((k) => [k, t('kind_' + k)])], c.kind))),
          U.field(t('questions'), h('select', { class: 'inp', tid: 'theme-practice-count', on: { change: (e) => { c.count = Number(e.target.value); } } }, U.options([[10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50'], [112, t('countAll')]], c.count)))),
        h('div', { class: 'row' }, start))),
      h('ul', { class: 'kinds' }, availableKinds.map((k) => {
        const list = poolOf(tp, k), n = doneIn(list);
        return h('li', { class: 'kind panel' }, h('div', { class: 'kind-text' }, h('strong', null, t('kind_' + k)), h('p', { class: 'muted' }, t('kindDesc_' + k))),
          h('span', { class: 'meter thin' }, h('i', { style: 'width:' + 100 * n / list.length + '%' })), h('span', { class: 'hc-num' }, n + ' / ' + list.length),
          U.btn(t('start'), { class: 'btn', tid: 'start-kind-' + k, 'aria-label': t('start') + ': ' + t('kind_' + k), on: { click: () => startPractice(tp, { kind: k, count: Math.min(20, list.length) }) } }));
      })));
  }

  function render(host, p) {
    if (window.N5_LEGACY_TOPIC_MAP && window.N5_LEGACY_TOPIC_MAP[p.topic]) p.topic = window.N5_LEGACY_TOPIC_MAP[p.topic];
    const tp = G.find((x) => x.id === p.topic);
    if (!tp) { p.topic = undefined; listPage(host); return; }
    const tab = TABS.some(([k]) => k === p.tab) ? p.tab : 'study';
    p.tab = tab;
    if (!(tab === 'practice' && P.active('grammar'))) {
      host.append(h('header', { class: 'head' }, h('h1', { tid: 'topic-title' }, L(tp.title)), h('p', { class: 'lead' }, mixed(L(tp.lead)))), window.N5App.tabs('grammar', TABS, tab, { topic: tp.id }));
    }
    const body = h('div', { class: 'tab-body' });
    host.append(body);
    ({ study: studyTab, dialogue: dialogueTab, reading: readingTab, practice: practiceTab })[tab](body, tp, p);
    const i = G.indexOf(tp);
    if (tab !== 'practice') {
      host.append(h('div', { class: 'pager' }, i ? h('button', { type: 'button', class: 'btn quiet', on: { click: () => window.N5App.go('grammar', { topic: G[i - 1].id }) } }, U.icon('prev'), h('span', null, L(G[i - 1].title))) : h('span'),
        i < G.length - 1 ? h('button', { type: 'button', class: 'btn quiet', on: { click: () => window.N5App.go('grammar', { topic: G[i + 1].id }) } }, h('span', null, L(G[i + 1].title)), U.icon('next')) : null));
    }
    if (i === G.length - 1 && tab !== 'practice') host.append(h('section', { class: 'panel final-exam' }, h('h2', null, t('navTest')), h('p', { class: 'muted' }, t('testLead')), h('div', { class: 'row' }, U.btn(t('testStart'), { class: 'btn primary', tid: 'course-final-exam', on: { click: () => window.N5App.go('test', {}) } }))));
  }
  function crumbs(p) {
    const i = G.findIndex((x) => x.id === p.topic);
    return [['navGrammar', 'grammar', {}], i >= 0 ? [null, 'grammar', { topic: p.topic, tab: 'study' }, t('topicN', { n: i + 1 })] : null, i >= 0 && p.tab !== 'study' ? [TABS.find(([k]) => k === p.tab)[1]] : null];
  }
  window.N5GrammarView = { render, crumbs, adapt, startPractice, byId };
}());
