/*
 * Exercise engine shared by the vocabulary, kanji and grammar sections.
 *
 * A question: {
 *   id, store, ref            where the answer is recorded
 *   kind                      'mcq' | 'type' | 'order'
 *   ins                       key of the instruction text
 *   prompt()                  nodes shown above the answer area
 *   options, optionNode(v)    raw values and their label in the current language
 *   answer, answerNode()      raw right value and how it is shown afterwards
 *   brief(), short()          question and answer in one line for the list of mistakes
 *   check(text)               for typed answers
 *   chunks, orders, lines     for word order (lines: the pieces are whole lines of a dialogue)
 *   audio, transcript, key    for listening; the text is shown only after the check
 *   explain(ok)               nodes shown after the check
 *   fallback()                replacement for a question that only makes sense in the Uzbek interface
 * }
 * Raw values never change with the interface language, so switching it in the middle of a question is safe.
 */
(function () {
  'use strict';
  const U = window.N5UI;
  const A = window.N5Audio;
  const { h, add, clear, jp } = U;
  const t = (k, v) => window.N5_I18N.t(k, v);
  const L = (x) => window.N5_I18N.L(x);
  let S = null;

  function start(cfg) {
    A.stop();
    S = { owner: cfg.owner, cfg, qs: cfg.questions, host: null, i: 0, log: [], gained: 0, done: false };
    reset();
    window.__N5ActiveSession = {
      currentQ: () => (S && !S.done ? S.qs[S.i] : null),
      get index() { return S ? S.i : -1; },
      get total() { return S ? S.qs.length : 0; },
      get checked() { return !!S && S.checked; },
      get lastOk() { return !!S && S.ok; },
      get score() { return S ? S.log.filter((x) => x.ok).length : 0; }
    };
  }
  function reset() {
    const q = S.qs[S.i];
    S.sel = null; S.typed = ''; S.picked = []; S.checked = false; S.ok = false; S.played = false; S.palette = false;
    if (q && q.kind === 'order') {
      let perm = q.chunks.map((_, i) => i);
      for (let n = 0; n < 20; n += 1) {
        perm = U.shuffle(perm);
        if (!isRight(q, perm)) break;
      }
      S.perm = perm;
    }
  }
  function active(owner) { return !!S && S.owner === owner; }
  function end() { A.stop(); S = null; window.__N5ActiveSession = null; }
  function mount(host) { S.host = host; draw(); }

  function isRight(q, seq) {
    if (seq.length !== q.chunks.length) return false;
    const text = (ids) => ids.map((i) => q.chunks[i]).join('|');
    return q.orders.some((o) => text(o) === text(seq));
  }
  function ready() {
    const q = S.qs[S.i];
    if (q.kind === 'type') return S.typed.trim() !== '';
    if (q.kind === 'order') return S.picked.length === q.chunks.length;
    return S.sel !== null;
  }

  /* ---------- actions ---------- */
  function select(value) {
    if (S.checked) return;
    S.sel = value;
    S.host.querySelectorAll('.opt').forEach((b) => {
      const on = b.dataset.value === value;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-pressed', String(on));
    });
    S.host.querySelector('[data-testid="quiz-check"]').disabled = false;
  }
  function check(giveUp) {
    if (S.checked || (!giveUp && !ready())) return;
    const q = S.qs[S.i];
    let ok = false;
    if (!giveUp) {
      if (q.kind === 'type') ok = q.check(S.typed);
      else if (q.kind === 'order') ok = isRight(q, S.picked);
      else ok = S.sel === q.answer;
    }
    S.checked = true;
    S.ok = ok;
    S.gain = U.recordAnswer(q.store, q.ref, ok);
    S.gained += S.gain;
    S.log.push({ q, ok });
    A.stop();
    draw();
    const next = S.host.querySelector('[data-testid="quiz-next"]');
    if (next) {
      next.focus({ preventScroll: true });
      const fb = S.host.querySelector('.feedback');
      const box = fb.getBoundingClientRect();
      const low = box.bottom - window.innerHeight + 90;
      if (low > 0) window.scrollBy({ top: Math.min(low, box.top - 20), behavior: 'smooth' });
    }
  }
  function next() {
    if (!S.checked) return;
    A.stop();
    if (S.i + 1 >= S.qs.length) S.done = true;
    else { S.i += 1; reset(); }
    draw();
    window.scrollTo(0, 0);
    if (!S.done && S.qs[S.i].kind === 'type') { const f = S.host.querySelector('.type-input'); if (f) f.focus({ preventScroll: true }); }
  }
  function leave() { const cfg = S.cfg; end(); cfg.onClose(); }

  /* ---------- drawing ---------- */
  function draw() {
    if (!S || !S.host) return;
    const q = S.done ? null : S.qs[S.i];
    if (q && q.fallback && !S.checked && U.lang() !== 'uzb') { S.qs[S.i] = q.fallback(); reset(); }
    clear(S.host).append(S.done ? summary() : question());
  }

  function question() {
    const q = S.qs[S.i];
    const n = S.qs.length;
    const box = h('section', { class: 'quiz', tid: 'quiz', data: { qid: q.id, kind: q.kind } });
    const done = S.i + (S.checked ? 1 : 0);
    box.append(h('div', { class: 'quiz-head' },
      U.iconBtn('cross', t('endSession'), { tid: 'quiz-exit', on: { click: leave } }),
      h('div', { class: 'meter', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': done, 'aria-label': t('questionOf', { n: S.i + 1, total: n }) }, h('i', { style: 'width:' + (100 * done / n) + '%' })),
      h('span', { class: 'quiz-count', tid: 'quiz-count' }, (S.i + 1) + ' / ' + n)));

    const card = h('div', { class: 'quiz-card' }, h('p', { class: 'quiz-ins', tid: 'quiz-instruction' }, t(q.ins)));
    if (q.audio && q.transcript) card.append(listenBox(q));
    add(card, [q.prompt ? q.prompt() : null]);
    if (q.kind === 'type') card.append(typeArea(q));
    else if (q.kind === 'order') card.append(orderArea(q));
    else card.append(optionArea(q));
    if (S.checked) card.append(feedback(q));
    box.append(card);

    box.append(h('div', { class: 'quiz-foot' }, S.checked
      ? U.btn(S.i + 1 < n ? t('next') : t('toResults'), { class: 'btn primary', tid: 'quiz-next', on: { click: next } })
      : [U.btn(t('check'), { class: 'btn primary', tid: 'quiz-check', disabled: !ready(), on: { click: () => check(false) } }),
        U.btn(t('dontKnow'), { class: 'btn quiet', tid: 'quiz-dunno', on: { click: () => check(true) } })]));
    return box;
  }

  function listenBox(q) {
    const b = U.btn(t('listen'), { class: 'btn listen', tid: 'quiz-audio', data: { audio: q.audio } }, 'play');
    b.addEventListener('click', () => A.play(q.audio, b));
    if (!S.played && !S.checked) {
      S.played = true;
      setTimeout(() => { if (b.isConnected && S && !S.checked) A.play(q.audio, b); }, 250);
    }
    return h('div', { class: 'listen-box' }, b, A.slowButton());
  }

  function optionArea(q) {
    const wide = q.options.some((o) => { const x = q.optionNode(o); return (x.textContent || '').length > 26; });
    return h('div', { class: 'opts' + (wide ? ' wide' : ''), role: 'group' }, q.options.map((v) => {
      const node = q.optionNode(v);
      const right = v === q.answer;
      const cls = ['opt'];
      if (S.sel === v) cls.push('selected');
      if (S.checked) cls.push(right ? 'right' : S.sel === v ? 'wrong' : 'dim');
      const b = h('button', { type: 'button', class: cls.join(' '), tid: 'quiz-opt', data: { value: v }, 'aria-pressed': String(S.sel === v), disabled: S.checked, on: { click: () => select(v) } }, node);
      if (S.checked && (right || S.sel === v)) b.append(U.icon(right ? 'check' : 'cross'));
      return b;
    }));
  }

  /* typed answer with a kana keyboard */
  const KANA = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や　ゆ　よ', 'らりるれろ', 'わ　を　ん', 'がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ', 'ゃゅょっー'];
  function typeArea(q) {
    const jpAnswer = q.answerLang !== 'uz';
    const input = h('input', {
      class: 'type-input' + (jpAnswer ? ' jp' : ''), tid: 'quiz-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': t('yourAnswer'),
      placeholder: jpAnswer ? t('typePlaceholder') : t('yourAnswer'), value: S.typed, disabled: S.checked
    });
    const echo = h('p', { class: 'type-echo jp', lang: 'ja', 'aria-hidden': 'true' });
    const sync = () => {
      S.typed = input.value;
      echo.textContent = jpAnswer && /[a-z]/i.test(input.value) ? U.romaToKana(input.value) : '';
      const c = S.host && S.host.querySelector('[data-testid="quiz-check"]');
      if (c) c.disabled = !ready();
    };
    input.addEventListener('input', sync);
    if (jpAnswer && /[a-z]/i.test(S.typed)) echo.textContent = U.romaToKana(S.typed);
    const wrap = h('div', { class: 'type-area' + (S.checked ? (S.ok ? ' right' : ' wrong') : '') }, input, jpAnswer ? echo : null);
    if (!jpAnswer || S.checked) return wrap;
    const insert = (ch) => {
      const a = input.selectionStart, b = input.selectionEnd;
      input.value = input.value.slice(0, a) + ch + input.value.slice(b);
      input.setSelectionRange(a + ch.length, a + ch.length);
      sync();
    };
    const pal = h('div', { class: 'palette jp', lang: 'ja', tid: 'kana-palette', hidden: !S.palette },
      KANA.map((row) => h('div', { class: 'kana-row' }, [...row].map((ch) => (ch === '　' ? h('span')
        : h('button', { type: 'button', class: 'kana-key', tid: 'kana-key', on: { mousedown: (e) => e.preventDefault(), click: () => insert(ch) } }, ch))))));
    const toggle = h('button', { type: 'button', class: 'chip' + (S.palette ? ' on' : ''), tid: 'kana-toggle', 'aria-expanded': String(S.palette) }, t('kanaKeyboard'));
    toggle.addEventListener('click', () => {
      S.palette = !S.palette;
      pal.hidden = !S.palette;
      toggle.classList.toggle('on', S.palette);
      toggle.setAttribute('aria-expanded', String(S.palette));
    });
    const back = h('button', { type: 'button', class: 'chip', tid: 'kana-back', on: { mousedown: (e) => e.preventDefault(), click: () => { input.value = input.value.slice(0, -1); sync(); } } }, t('erase'));
    wrap.append(h('div', { class: 'type-tools' }, toggle, back), pal);
    return wrap;
  }

  /* word order and order of lines */
  function redrawTiles() {
    draw();
    const f = S.host.querySelector('.chunk-tile:not(:disabled)') || S.host.querySelector('[data-testid="quiz-check"]');
    if (f) f.focus({ preventScroll: true });
  }
  function orderArea(q) {
    const line = h('div', { class: 'order-line' + (S.checked ? (S.ok ? ' right' : ' wrong') : ''), tid: 'order-line', 'aria-label': t('yourAnswer') });
    if (!S.picked.length) line.append(h('span', { class: 'order-empty' }, t(q.lines ? 'orderEmptyLines' : 'orderEmpty')));
    S.picked.forEach((i, at) => line.append(h('button', {
      type: 'button', class: 'tile jp', lang: 'ja', tid: 'picked-tile', disabled: S.checked, on: { click: () => { S.picked.splice(at, 1); redrawTiles(); } }
    }, jp(q.chunks[i]))));
    const bank = S.checked ? null : h('div', { class: 'order-bank' }, S.perm.map((i) => {
      const used = S.picked.includes(i);
      return h('button', {
        type: 'button', class: 'tile jp chunk-tile' + (used ? ' picked' : ''), lang: 'ja', tid: 'chunk-tile', data: { chunk: String(i) }, disabled: used, on: { click: () => { S.picked.push(i); redrawTiles(); } }
      }, jp(q.chunks[i]));
    }));
    return h('div', { class: 'order' + (q.lines ? ' lines' : '') }, line, bank);
  }

  function feedback(q) {
    const box = h('div', { class: 'feedback ' + (S.ok ? 'ok success' : 'bad'), role: 'status', tid: 'quiz-feedback' },
      h('p', { class: 'fb-title' }, U.icon(S.ok ? 'check' : 'cross'), h('strong', null, t(S.ok ? 'correct' : 'incorrect')), h('span', { class: 'fb-xp' }, '+' + S.gain + ' XP')));
    if (!S.ok) box.append(h('div', { class: 'fb-answer' }, h('span', { class: 'lbl' }, t('rightAnswer')), h('div', null, q.answerNode())));
    if (q.transcript) box.append(transcript(q));
    if (q.explain) add(box, [q.explain(S.ok)]);
    return box;
  }
  /** Text of a recording with the decisive words marked. */
  function transcript(q) {
    const keys = (q.key || '').split(' … ').filter(Boolean);
    return h('div', { class: 'transcript', tid: 'transcript' }, q.transcript.map(([who, text]) => {
      const p = h('p', { class: 'tr-line' }, who ? h('span', { class: 'who who-' + who, title: t(who === 'F' ? 'voiceF' : 'voiceM') }, t(who === 'F' ? 'voiceFshort' : 'voiceMshort')) : null);
      const hit = keys.find((k) => text.includes(k));
      if (!hit) return add(p, [jp(text)]);
      const at = text.indexOf(hit);
      return add(p, [h('span', { class: 'jp', lang: 'ja' }, jp(text.slice(0, at)), h('mark', null, jp(hit)), jp(text.slice(at + hit.length)))]);
    }));
  }

  function summary() {
    const n = S.log.length, good = S.log.filter((x) => x.ok).length;
    const part = good / n;
    const bad = S.log.filter((x) => !x.ok).map((x) => x.q);
    const cfg = S.cfg;
    const seen = new Set();
    return h('section', { class: 'summary', tid: 'session-summary' },
      h('div', { class: 'sum-top' },
        U.art(part >= 0.8 ? 'cheer' : part >= 0.5 ? 'read' : 'think', 'big'),
        h('div', { class: 'sum-text' },
          h('h2', null, t(part >= 0.8 ? 'sumGreat' : part >= 0.5 ? 'sumGood' : 'sumWeak')),
          h('p', { class: 'sum-score', tid: 'summary-score' }, h('b', null, good), ' / ' + n),
          h('p', { class: 'muted' }, t('sumXp', { xp: S.gained }) + (bad.length ? ' ' + t('sumMistakes', { n: bad.length }) : ' ' + t('sumNoMistakes'))),
          h('div', { class: 'row' },
            bad.length ? U.btn(t('repeatMistakes'), { class: 'btn primary', tid: 'summary-repeat', on: { click: () => { const host = S.host; start(Object.assign({}, cfg, { questions: U.shuffle(bad) })); mount(host); } } }) : null,
            cfg.again ? U.btn(t('newSet'), { class: 'btn' + (bad.length ? '' : ' primary'), tid: 'summary-again', on: { click: () => { const host = S.host; start(Object.assign({}, cfg, { questions: cfg.again() })); mount(host); } } }) : null,
            U.btn(t('back'), { class: 'btn quiet', tid: 'summary-back', on: { click: leave } }))),
        part >= 0.8 ? h('span', { class: 'stamp jp', lang: 'ja', 'aria-hidden': 'true' }, part === 1 ? '満点' : '合格') : null),
      bad.length ? h('div', { class: 'sum-bad' }, h('h3', null, t('worthRepeating')),
        bad.filter((q) => !seen.has(q.id) && seen.add(q.id)).map((q) => h('div', { class: 'bad-row' }, h('div', { class: 'bad-q' }, q.brief ? q.brief() : q.prompt()), h('div', { class: 'bad-a' }, (q.short || q.answerNode)())))) : null);
  }

  document.addEventListener('keydown', (e) => {
    if (!S || !S.host || !S.host.isConnected || S.done || U.isModalOpen() || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    const el = e.target;
    const typing = el.tagName === 'INPUT' || el.tagName === 'SELECT';
    if (e.key === 'Enter') {
      if (el.tagName === 'BUTTON' && !el.classList.contains('opt') && !el.classList.contains('tile')) return;
      e.preventDefault();
      if (S.checked) next(); else check(false);
    } else if (!typing && /^[1-4a-dA-D]$/.test(e.key) && !S.checked && S.qs[S.i].options) {
      const v = S.qs[S.i].options['1234'.includes(e.key) ? Number(e.key) - 1 : 'abcd'.indexOf(e.key.toLowerCase())];
      if (v !== undefined) select(v);
    }
  });

  /** Take `count` items: those never answered right come first. */
  function choose(list, count, store, idOf) {
    const done = U.loadState()[store];
    const fresh = [], old = [];
    U.shuffle(list).forEach((x) => { const r = done[idOf(x)]; (r && r.c > 0 && r.e === 0 ? old : fresh).push(x); });
    return U.shuffle(fresh.concat(old).slice(0, count));
  }

  window.N5Practice = { start, mount, active, end, choose, transcript, redraw: draw, L };
}());
