/* Shared helpers: saved progress, DOM building, furigana, dialogs, answer checking. */
(function () {
  'use strict';
  const KEY = 'nihongo-n5:progress';
  const LANG_KEY = 'nihongo-n5:lang';
  const STORES = ['vocab', 'kanji', 'grammar'];
  const MISTAKE = 2;             // right answers in a row that take an item off the mistakes list
  const t = (k, v) => window.N5_I18N.t(k, v);

  /* ---------- saved state ---------- */
  function defaults() {
    return {
      v: 1, lang: 'eng', theme: 'light', furigana: true, xp: 0, streak: 0, bestStreak: 0,
      vocab: {}, kanji: {}, grammar: {}, test1Best: 0, test1Runs: 0, test1Last: null, last: null
    };
  }
  function int(x, max) { return Number.isFinite(x) && x > 0 ? Math.min(Math.floor(x), max || 1e9) : 0; }

  /** Accepts anything and returns a complete, safe state. */
  function sanitize(raw) {
    const s = defaults();
    if (!raw || typeof raw !== 'object') return s;
    if (['eng', 'uzb', 'rus'].includes(raw.lang)) s.lang = raw.lang;
    if (raw.theme === 'dark') s.theme = 'dark';
    if (raw.furigana === false) s.furigana = false;
    s.xp = int(raw.xp);
    s.streak = int(raw.streak);
    s.bestStreak = Math.max(int(raw.bestStreak), s.streak);
    s.test1Best = int(raw.test1Best, 50);
    s.test1Runs = int(raw.test1Runs);
    STORES.forEach((name) => {
      const src = raw[name];
      if (!src || typeof src !== 'object') return;
      Object.keys(src).forEach((id) => {
        const r = src[id];
        if (!r || typeof r !== 'object' || !/^[\w-]{1,24}$/.test(id)) return;
        const rec = { c: int(r.c), w: int(r.w), e: int(r.e, MISTAKE) };
        if (rec.c || rec.w || rec.e) s[name][id] = rec;
      });
    });
    const l = raw.test1Last;
    if (l && Array.isArray(l.ids) && l.answers && typeof l.answers === 'object') {
      s.test1Last = { ids: l.ids.map(String).slice(0, 50), answers: {}, score: int(l.score, 50), time: int(l.time), date: String(l.date || '').slice(0, 10) };
      Object.keys(l.answers).forEach((k) => { s.test1Last.answers[k] = String(l.answers[k]); });
    }
    const p = raw.last;
    if (p && typeof p.view === 'string' && p.params && typeof p.params === 'object') s.last = { view: p.view, params: p.params };
    return s;
  }

  let state = null;
  function loadState() {
    if (!state) {
      let raw = null;
      try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
      state = sanitize(raw);
    }
    return state;
  }
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(loadState())); } catch (e) { toast(t('saveFailed')); }
  }
  function replaceState(raw) { state = sanitize(raw); saveState(); return state; }
  /* The program can be open in two tabs. What the other tab saves is read again here, otherwise the next answer in this tab would erase it. */
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    state = null;
    document.dispatchEvent(new CustomEvent('n5:saved'));
  });

  /** Store one answer. Returns the XP earned. */
  function recordAnswer(store, id, ok, opts) {
    const s = loadState();
    const rec = s[store][id] || { c: 0, w: 0, e: 0 };
    if (ok) { rec.c += 1; rec.e = Math.max(0, rec.e - 1); } else { rec.w += 1; rec.e = MISTAKE; }
    s[store][id] = rec;
    let gain = 0;
    if (!opts || opts.xp !== false) {
      gain = ok ? 10 : 2;
      s.xp += gain;
      s.streak = ok ? s.streak + 1 : 0;
      s.bestStreak = Math.max(s.bestStreak, s.streak);
    }
    saveState();
    document.dispatchEvent(new CustomEvent('n5:progress'));
    return gain;
  }
  function levelInfo(xp) {
    const n = Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2);
    const from = 50 * n * (n - 1), to = 50 * n * (n + 1);
    return { level: n, from, to, part: (xp - from) / (to - from) };
  }
  const learned = (store) => Object.values(loadState()[store]).filter((r) => r.c > 0).length;
  const mistakes = (store) => Object.keys(loadState()[store]).filter((id) => loadState()[store][id].e > 0);

  /* ---------- language ---------- */
  const lang = () => window.N5_I18N.lang;
  function pick(u, e, r) { return lang() === 'uzb' ? u : lang() === 'rus' ? r : e; }
  function meaning(o) { return pick(o.uz || o.uzShort, o.en, o.ru); }
  /** First meaning without notes in brackets, for quiz options. "To make (a phone call)" keeps its note: the verb alone says nothing. */
  function shortMeaning(o) {
    if (lang() === 'uzb' && o.uzShort) return o.uzShort;
    if (hasObject(o)) return meaning(o);
    return cut(meaning(o));
  }
  const hasObject = (o) => /［[^］]*～］/.test(o.kana || '');
  function cut(text) {
    const s = text.replace(/\s*\([^)]*\)/g, '').replace(/\s*;\s*/g, '; ').trim();
    return (s.length > 46 ? s.split('; ')[0] : s) || text;
  }

  const SENSES = new WeakMap();
  function senses(o) {
    if (!SENSES.has(o)) {
      SENSES.set(o, ['uz', 'en', 'ru'].map((l) => new Set([cut(o[l]), ...o[l].replace(/\([^)]*\)/g, '').split(/[;,/]/)]
        .map((x) => x.toLowerCase().replace(/[.!?…～«»"“”]/g, '').replace(/^\s*(?:(?:to be|be|to|an|a|the)\s+)?/, '').trim()).filter(Boolean))));
    }
    return SENSES.get(o);
  }
  /** True when two entries share a meaning in any language: both could then be a right answer to one question. */
  function sameSense(a, b) {
    const x = senses(a), y = senses(b);
    return x.some((set, i) => [...set].some((s) => y[i].has(s)));
  }

  /* ---------- DOM ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'on') Object.entries(v).forEach(([ev, fn]) => el.addEventListener(ev, fn));
      else if (k === 'data') Object.entries(v).forEach(([d, x]) => { el.dataset[d] = x; });
      else if (k === 'tid') el.dataset.testid = v;
      else if (k === 'disabled' || k === 'checked' || k === 'selected' || k === 'value') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    add(el, kids);
    return el;
  }
  function add(el, kids) {
    kids.flat(Infinity).forEach((k) => {
      if (k === null || k === undefined || k === false) return;
      el.append(k.nodeType ? k : String(k));
    });
    return el;
  }
  function clear(el) { while (el.firstChild) el.firstChild.remove(); return el; }
  const NS = 'http://www.w3.org/2000/svg';
  const ICONS = {
    play: 'M8 5.500v13l10.500-6.500z', stop: 'M7 7h10v10H7z', check: 'm5 12.500 4.500 4.500L19 7.500', cross: 'M6.500 6.500l11 11M17.500 6.500l-11 11',
    next: 'M9 5.500 15.500 12 9 18.500', prev: 'M15 5.500 8.500 12 15 18.500', undo: 'M8.500 5 4.500 9l4 4M5 9h8.500a5.500 5.500 0 0 1 0 11H9',
    trash: 'M5 7h14M10 4h4M7 7l1 13h8l1-13', speak: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11',
    grid: 'M4 4h16v16H4zM12 4v16M4 12h16', ghost: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
    save: 'M12 4v11M7.500 11 12 15.500 16.500 11M5 19.500h14', load: 'M12 15.500V4.500M7.500 9 12 4.500 16.500 9M5 19.500h14', search: 'M10.500 5a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM14.500 14.500 20 20',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400', moon: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z'
  };
  function icon(name) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'ico ico-' + name);
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', ICONS[name]);
    s.append(p);
    return s;
  }
  function btn(label, attrs, ico) {
    return h('button', Object.assign({ type: 'button', class: 'btn' }, attrs), ico ? icon(ico) : null, label ? h('span', null, label) : null);
  }
  function iconBtn(ico, label, attrs) {
    return h('button', Object.assign({ type: 'button', class: 'ibtn', 'aria-label': label, title: label }, attrs), icon(ico));
  }
  function options(list, current) {
    return list.map(([value, label, off]) => h('option', { value: String(value), selected: String(value) === String(current), disabled: !!off }, label));
  }
  function field(label, control) { return h('label', { class: 'field' }, h('span', null, label), control); }
  function art(name, cls) {
    return h('span', { class: 'art ' + (cls || '') }, h('img', { src: 'assets/art/boy-' + name + '.webp', alt: '', draggable: 'false' }));
  }

  /* ---------- Japanese text ---------- */
  const RUBY = /([\u4e00-\u9fff々〆ヶ]+)\[([ぁ-ゖァ-ヺー]+)\]/g;
  const JP = /[\u3040-\u30ff\u4e00-\u9fff々〆]/;
  const JP_RUN = /[\u3000-\u30ff\u4e00-\u9fff々〆〜～＿…［］（）「」【】？！，：０-９]*[\u3040-\u30ff\u4e00-\u9fff々〆](?:[\u3000-\u30ff\u4e00-\u9fff々〆〜～＿［］（）「」【】？！：０-９]|\[[ぁ-ゖァ-ヺー]+\]|…)*/g;
  const isJp = (s) => JP.test(s);
  const plain = (s) => s.replace(RUBY, '$1');
  const kana = (s) => s.replace(RUBY, '$2');
  /** 漢字[かんじ] -> <ruby>; ＿＿＿ -> gap; 【…】 -> underlined word */
  function rubyNodes(text) {
    const out = [];
    let last = 0;
    const push = (s) => s.split(/(＿+|【[^】]*】)/).forEach((p) => {
      if (!p) return;
      if (p[0] === '＿') out.push(h('span', { class: 'gap' }));
      else if (p[0] === '【') out.push(h('span', { class: 'target' }, p.slice(1, -1)));
      else out.push(p);
    });
    text.replace(RUBY, (m, k, r, at) => {
      push(text.slice(last, at));
      out.push(h('ruby', null, k, h('rt', null, r)));
      last = at + m.length;
      return m;
    });
    push(text.slice(last));
    return out;
  }
  function jp(text, cls, tag) { return h(tag || 'span', { class: 'jp' + (cls ? ' ' + cls : ''), lang: 'ja' }, rubyNodes(text)); }
  /** Text in the interface language with Japanese words inside. */
  function mixed(text) {
    const out = [];
    let last = 0;
    text.replace(JP_RUN, (m, at) => {
      if (at > last) out.push(text.slice(last, at));
      out.push(jp(m));
      last = at + m.length;
      return m;
    });
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  /** Word with its kana: 学生 / がくせい */
  function word(o, cls) {
    return h('span', { class: 'word ' + (cls || '') }, jp(o.kanji || o.kana, 'word-main'), o.kanji ? jp(o.kana, 'word-kana') : null);
  }

  /* ---------- typed answers ---------- */
  const toHira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const ROMA = {};
  ('a あ i い u う e え o お ka か ki き ku く ke け ko こ sa さ shi し si し su す se せ so そ ta た chi ち ti ち tsu つ tu つ te て to と ' +
   'na な ni に nu ぬ ne ね no の ha は hi ひ fu ふ hu ふ he へ ho ほ ma ま mi み mu む me め mo も ya や yu ゆ yo よ ra ら ri り ru る re れ ro ろ ' +
   'wa わ wo を ga が gi ぎ gu ぐ ge げ go ご za ざ ji じ zi じ zu ず ze ぜ zo ぞ da だ di ぢ du づ dzu づ de で do ど ba ば bi び bu ぶ be べ bo ぼ ' +
   'pa ぱ pi ぴ pu ぷ pe ぺ po ぽ fa ふぁ fi ふぃ fe ふぇ fo ふぉ va ゔぁ vi ゔぃ vu ゔ ve ゔぇ vo ゔぉ wi うぃ we うぇ she しぇ che ちぇ je じぇ thi てぃ dhi でぃ ' +
   'sha しゃ shu しゅ sho しょ sya しゃ syu しゅ syo しょ cha ちゃ chu ちゅ cho ちょ tya ちゃ tyu ちゅ tyo ちょ cya ちゃ cyu ちゅ cyo ちょ ja じゃ ju じゅ jo じょ jya じゃ jyu じゅ jyo じょ zya じゃ zyu じゅ zyo じょ')
    .split(' ').forEach((x, i, a) => { if (i % 2 === 0) ROMA[x] = a[i + 1]; });
  [['k', 'き'], ['g', 'ぎ'], ['n', 'に'], ['h', 'ひ'], ['b', 'び'], ['p', 'ぴ'], ['m', 'み'], ['r', 'り']].forEach(([c, k]) => {
    ROMA[c + 'ya'] = k + 'ゃ'; ROMA[c + 'yu'] = k + 'ゅ'; ROMA[c + 'yo'] = k + 'ょ';
  });
  /** Latin letters to hiragana; anything else stays as it is. */
  function romaToKana(text) {
    let s = text.toLowerCase().replace(/ā/g, 'aa').replace(/ī/g, 'ii').replace(/ū/g, 'uu').replace(/ē/g, 'ee').replace(/ō/g, 'ou').replace(/[’‘`]/g, "'");
    let out = '';
    while (s) {
      const c = s[0];
      if (!/[a-z]/.test(c)) { out += c === '-' ? 'ー' : c === "'" ? '' : c; s = s.slice(1); continue; }
      if (c === 'n' && (s.length === 1 || !/[aiueoy]/.test(s[1]))) {
        out += 'ん';
        s = s.slice(s === 'nn' ? 2 : 1);
        continue;
      }
      if (s.length > 1 && c === s[1] && !/[aiueon]/.test(c)) { out += 'っ'; s = s.slice(1); continue; }
      if (s.startsWith('tch')) { out += 'っ'; s = s.slice(1); continue; }
      let hit = '';
      for (let n = 3; n > 0 && !hit; n -= 1) if (ROMA[s.slice(0, n)]) hit = s.slice(0, n);
      if (!hit) { out += c; s = s.slice(1); continue; }
      out += ROMA[hit];
      s = s.slice(hit.length);
    }
    return out;
  }
  const VOWEL = { a: 'あかさたなはまやらわがざだばぱゃぁ', i: 'いきしちにひみりぎじぢびぴぃ', u: 'うくすつぬふむゆるぐずづぶぷゅぅゔ', e: 'えけせてねへめれげぜでべぺぇ', o: 'おこそとのほもよろをごぞどぼぽょぉ' };
  const VOWEL_KANA = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お' };
  /** One spelling for comparison: hiragana, long vowels written out, no spaces or punctuation. */
  function normJp(text) {
    let s = toHira(String(text).normalize('NFKC')).replace(/[\s。、.,!?！？・~〜～「」()（）［］[\]]/g, '');
    s = s.replace(/[ー－−-]/g, (m, at, all) => {
      const p = all[at - 1];
      const v = Object.keys(VOWEL).find((k) => VOWEL[k].includes(p));
      return v ? VOWEL_KANA[v] : '';
    });
    return s;
  }
  const SMALL = { や: 'ゃ', ゆ: 'ゅ', よ: 'ょ', あ: 'な', い: 'に', う: 'ぬ', え: 'ね', お: 'の' };
  /** Spellings that Latin letters do not tell apart: o/wo, wa/ha, e/he, ou/oo, kinyoubi/kin'youbi. */
  const softRoma = (s) => s.replace(/を/g, 'お').replace(/づ/g, 'ず').replace(/ぢ/g, 'じ').replace(/は$/, 'わ').replace(/へ$/, 'え')
    .replace(/([おこそとのほもよろごぞどぼぽょ])う/g, '$1お').replace(/([えけせてねへめれげぜでべぺ])い/g, '$1え')
    .replace(/ん([やゆよ])/g, (m, c) => 'に' + SMALL[c]).replace(/ん([あいうえお])/g, (m, c) => SMALL[c]);
  function checkJp(input, accept) {
    const latin = /[a-z]/i.test(input);
    const given = normJp(latin ? romaToKana(input) : input);
    if (!given) return false;
    return accept.some((a) => {
      const want = normJp(a);
      return given === want || (latin && softRoma(given) === softRoma(want));
    });
  }
  function normUz(s) {
    return s.normalize('NFKC').toLowerCase().replace(/[‘’ʻʼ`´']/g, "'").replace(/[.!?…"“”«»～]/g, '').replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function checkUz(input, text) {
    const given = normUz(input);
    if (!given) return false;
    const list = [text, text.replace(/\([^)]*\)/g, '')];
    text.replace(/\([^)]*\)/g, '').split(/[;,/]/).forEach((x) => list.push(x));
    return list.some((x) => normUz(x) && normUz(x) === given);
  }

  /* ---------- small tools ---------- */
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const pad = (n) => String(n).padStart(2, '0');
  const clock = (sec) => pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  let toastTimer = 0;
  function toast(text) {
    const el = document.getElementById('toast');
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), 3200);
  }

  /* ---------- dialogs ---------- */
  let dialog = null;
  /** cfg.render() builds {title, body, actions, cls}; it runs again when the language changes. */
  function modal(cfg) {
    closeModal();
    const back = document.activeElement;
    const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', tabindex: '-1', tid: cfg.tid });
    const veil = h('div', { class: 'veil', on: { mousedown: (e) => { if (e.target === veil) closeModal(); } } }, box);
    dialog = {
      draw() {
        const c = cfg.render();
        clear(box);
        box.className = 'modal ' + (c.cls || '');
        add(box, [
          h('div', { class: 'modal-head' }, h('h2', { id: 'modal-title' }, c.title), iconBtn('cross', t('close'), { class: 'ibtn', tid: 'modal-close', on: { click: closeModal } })),
          h('div', { class: 'modal-body' }, c.body), c.actions ? h('div', { class: 'modal-foot' }, c.actions) : null
        ]);
        box.setAttribute('aria-labelledby', 'modal-title');
      },
      close() { veil.remove(); dialog = null; if (back && back.isConnected) back.focus({ preventScroll: true }); if (cfg.onClose) cfg.onClose(); },
      box
    };
    dialog.draw();
    document.getElementById('layer').append(veil);
    (box.querySelector('.btn-ok') || box).focus({ preventScroll: true });
    return dialog;
  }
  function closeModal() { if (dialog) dialog.close(); }
  function redrawModal() { if (dialog) dialog.draw(); }
  document.addEventListener('keydown', (e) => {
    if (!dialog) return;
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key !== 'Tab') return;
    const f = [...dialog.box.querySelectorAll('button:not(:disabled), a[href], input, select')].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (e.shiftKey && (a === first || a === dialog.box)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
  });
  function confirmBox(titleKey, textKey, okKey, vars) {
    return new Promise((resolve) => {
      let yes = false;
      modal({
        tid: 'confirm',
        render: () => ({
          title: t(titleKey), body: h('p', null, t(textKey, vars)), cls: 'small',
          actions: [btn(t('cancel'), { class: 'btn quiet', on: { click: closeModal } }), btn(t(okKey), { class: 'btn primary btn-ok', tid: 'confirm-ok', on: { click: () => { yes = true; closeModal(); } } })]
        }),
        onClose: () => resolve(yes)
      });
    });
  }

  window.N5UI = {
    KEY, LANG_KEY, loadState, saveState, replaceState, sanitize, defaults, recordAnswer, levelInfo, learned, mistakes,
    lang, pick, meaning, shortMeaning, cut, sameSense, hasObject, h, add, clear, icon, btn, iconBtn, options, field, art, jp, mixed, word, isJp, plain, kana,
    romaToKana, normJp, checkJp, checkUz, shuffle, clock, today, toast, modal, closeModal, redrawModal, confirmBox, isModalOpen: () => !!dialog
  };
}());
