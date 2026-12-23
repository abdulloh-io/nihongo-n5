/* Vocabulary: table, flash cards, mistakes and practice. */
(function () {
  'use strict';
  const U = window.N5UI, A = window.N5Audio, P = window.N5Practice;
  const { h, jp } = U;
  const t = (k, v) => window.N5_I18N.t(k, v);
  const V = window.N5_VOCAB;
  const byId = Object.fromEntries(V.map((w) => [w.id, w]));
  const LESSONS = [...new Set(V.map((w) => w.lesson))];
  const TABS = [['table', 'tabTable'], ['cards', 'tabCards'], ['errors', 'tabErrors'], ['practice', 'tabPractice']];
  const MODES = ['jp2uz-mcq', 'uz2jp-mcq', 'uz2jp-type', 'jp2uz-type', 'mixed'];

  const spoken = (w) => w.acc[0];
  /** Word class guessed from its form; wrong options are taken from the same class. */
  function kind(w) {
    const k = w.kana;
    if (/[。？]/.test(k)) return 'phrase';
    if (/^～|～$/.test(k)) return 'affix';
    if (/ます(［.*］)?$/.test(k)) return 'verb';
    if (/［な］$/.test(k)) return 'na';
    if (/い(［.*］|（.*）)?$/.test(k) && (w.kanji ? /い(［.*］)?$/.test(w.kanji) : /^(いい（よい）|おいしい|すばらしい|おもしろい|かわいい|うるさい|きたない|すごい)/.test(k))) return 'adj';
    return 'noun';
  }
  const KIND = Object.fromEntries(V.map((w) => [w.id, kind(w)]));
  /** Words too close in meaning to stand side by side in one question, although their translations differ. */
  const TWINS = [['しょくじします', 'たべます'], ['そんなに', 'あまり'], ['きゅうこう', 'とっきゅう'], ['コンピューター', 'パソコン'], ['でかけます', 'でます［きっさてんを～］'], ['ここ', 'こちら', 'こっち'], ['そこ', 'そちら', 'そっち'], ['あそこ', 'あちら', 'あっち'],
    ['これ', 'この～', 'こちら'], ['それ', 'その～', 'そう'], ['あれ', 'あの～', 'あのひと（あのかた）'], ['おちゃ', 'こうちゃ'], ['かいしゃいん', 'しゃいん']];
  const twins = (a, b) => TWINS.some((g) => g.includes(a.kana) && g.includes(b.kana));
  const differ = (a, b) => !U.sameSense(a, b) && !twins(a, b);
  const sameJp = (a, b) => a.kana === b.kana || a.acc.some((x) => b.acc.includes(x)) || (a.kanji !== '' && a.kanji === b.kanji);

  function wrongOptions(w) {
    const rank = (x) => (KIND[x.id] === KIND[w.id] ? 0 : 4) + (U.hasObject(x) === U.hasObject(w) ? 0 : 1.5) + Math.min(3, Math.abs(x.lesson - w.lesson) / 3) + Math.random() * 2;
    const pool = V.filter((x) => x !== w && !sameJp(x, w) && differ(x, w)).map((x) => [rank(x), x]).sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const [, x] of pool) {
      if (out.every((y) => differ(x, y) && !sameJp(x, y))) out.push(x);
      if (out.length === 3) break;
    }
    return out;
  }

  function info(w) {
    return h('div', { class: 'fb-word' }, U.word(w), h('span', { class: 'fb-mean' }, U.meaning(w)), A.speakButton(spoken(w)));
  }
  function question(w, mode) {
    const base = { id: w.id + ':' + mode, store: 'vocab', ref: w.id, mode, answerNode: () => info(w), explain: (ok) => (ok ? info(w) : null), brief: () => U.word(w), short: () => h('span', null, U.shortMeaning(w)) };
    const showJp = () => h('div', { class: 'q-word' }, U.word(w, 'big'), A.speakButton(spoken(w)));
    const showMeaning = () => h('p', { class: 'q-mean' }, U.meaning(w));
    if (mode === 'jp2uz-mcq') {
      return Object.assign(base, { kind: 'mcq', ins: 'insWordMeaning', prompt: showJp, answer: w.id, options: U.shuffle([w, ...wrongOptions(w)]).map((x) => x.id), optionNode: (id) => h('span', null, U.shortMeaning(byId[id])) });
    }
    if (mode === 'uz2jp-mcq') {
      return Object.assign(base, { kind: 'mcq', ins: 'insWordJp', prompt: showMeaning, answer: w.id, options: U.shuffle([w, ...wrongOptions(w)]).map((x) => x.id), optionNode: (id) => U.word(byId[id]) });
    }
    if (mode === 'jp2uz-type') {
      return Object.assign(base, { kind: 'type', answerLang: 'uz', ins: 'insTypeMeaning', prompt: showJp, answer: w.uz, check: (s) => U.checkUz(s, w.uz), fallback: () => question(w, 'jp2uz-mcq') });
    }
    return Object.assign(base, {
      kind: 'type', ins: 'insTypeWord', prompt: showMeaning, answer: w.acc[0],
      check: (s) => {
        const mine = U.cut(U.meaning(w)).toLowerCase();
        return V.filter((x) => x === w || U.cut(U.meaning(x)).toLowerCase() === mine).some((x) => U.checkJp(s, x.acc.concat(x.kanji ? x.kanji.replace(/［.*?］|（.*?）|～/g, '').split(/[、／]/) : [])));
      }
    });
  }
  function modesFor(mode) {
    if (mode !== 'mixed') return [mode];
    return U.lang() === 'uzb' ? MODES.slice(0, 4) : MODES.slice(0, 3);
  }
  function buildSet(words, mode, count) {
    const modes = modesFor(mode);
    return P.choose(words, count, 'vocab', (w) => w.id).map((w, i) => {
      let m = modes[i % modes.length];
      if (KIND[w.id] === 'phrase' && m === 'jp2uz-type') m = 'jp2uz-mcq';
      return question(w, m);
    });
  }

  /* ---------- parts of the page ---------- */
  const lessonOptions = (cur, all) => U.options([...(all ? [['all', t('allLessons')]] : []), ...LESSONS.map((n) => [n, t('lessonN', { n })])], cur);
  const pickLesson = (p) => (p.lesson === 'all' ? 'all' : LESSONS.includes(Number(p.lesson)) ? Number(p.lesson) : 1);

  function markOf(id) {
    const r = U.loadState().vocab[id];
    if (!r) return h('span', { class: 'mark' });
    return h('span', { class: 'mark ' + (r.e ? 'bad' : r.c ? 'good' : ''), title: t('rightWrong', { c: r.c, w: r.w }) }, r.c + ' / ' + (r.c + r.w));
  }
  function toRomaji(text) {
    const s = Array.from(text).map((c) => { const n = c.charCodeAt(0); return n >= 0x30a1 && n <= 0x30f6 ? String.fromCharCode(n - 0x60) : c; }).join('');
    const m = { あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',わ:'wa',を:'o',ん:'n',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o',ゔ:'vu',ー:'-' };
    const combos={きゃ:'kya',きゅ:'kyu',きょ:'kyo',しゃ:'sha',しゅ:'shu',しょ:'sho',ちゃ:'cha',ちゅ:'chu',ちょ:'cho',にゃ:'nya',にゅ:'nyu',にょ:'nyo',ひゃ:'hya',ひゅ:'hyu',ひょ:'hyo',みゃ:'mya',みゅ:'myu',みょ:'myo',りゃ:'rya',りゅ:'ryu',りょ:'ryo',ぎゃ:'gya',ぎゅ:'gyu',ぎょ:'gyo',じゃ:'ja',じゅ:'ju',じょ:'jo',びゃ:'bya',びゅ:'byu',びょ:'byo',ぴゃ:'pya',ぴゅ:'pyu',ぴょ:'pyo'};
    let out='';
    for(let i=0;i<s.length;i++){
      if(s[i]==='っ'){const next=combos[s.slice(i+1,i+3)]||m[s[i+1]]||'';out+=next.startsWith('ch')?'t':(next[0]&&/[bcdfghjklmnpqrstvwxyz]/i.test(next[0])?next[0]:'');continue;}
      const pair=s.slice(i,i+2); if(combos[pair]){out+=combos[pair];i++;continue;}
      if(s[i]==='ん'&&/[あいうえおやゆよ]/.test(s[i+1]||'')){out+="n'";continue;}
      out+=m[s[i]]||s[i];
    }
    return out.replace(/a-/g, 'ā').replace(/i-/g, 'ī').replace(/u-/g, 'ū').replace(/e-/g, 'ē').replace(/o-/g, 'ō');
  }
  function table(words) {
    const voice = A.hasVoice();
    return h('table', { class: 'tbl', tid: 'vocab-table' },
      h('thead', null, h('tr', null, h('th', null, t('colReading')), h('th', null, t('colWord')), h('th', null, t('colRomaji')), h('th', null, t('colMeaning')), h('th', { class: 'num' }, t('colAnswers')), voice ? h('th', null) : null)),
      h('tbody', null, words.map((w) => h('tr', { tid: 'vocab-row', data: { id: w.id } },
        h('td', { class: 'td-kana jp' }, jp(w.kana)), h('td', { class: 'td-jp jp' }, jp(w.kanji || w.kana)), h('td', { class: 'td-romaji' }, toRomaji(w.kana)), h('td', { class: 'meaning' }, U.meaning(w)),
        h('td', { class: 'num' }, markOf(w.id)), voice ? h('td', { class: 'td-act' }, A.speakButton(spoken(w))) : null))));
  }
  function tableTab(host, p) {
    const lesson = p.q ? 'all' : pickLesson(p);
    const out = h('div', { class: 'tbl-wrap' });
    const count = h('span', { class: 'muted', tid: 'vocab-count' });
    const fill = () => {
      const q = (p.q || '').trim().toLowerCase();
      const roma = q && /^[a-z' -]+$/.test(q) ? U.romaToKana(q) : '';
      const list = V.filter((w) => (q ? [w.kana, w.kanji, U.meaning(w).toLowerCase()].some((x) => x.includes(q)) || (roma && U.normJp(w.kana).startsWith(U.normJp(roma))) : lesson === 'all' || w.lesson === lesson));
      count.textContent = t('wordsN', { n: list.length });
      U.clear(out).append(list.length ? table(list) : h('p', { class: 'empty' }, t('nothingFound')));
    };
    const search = h('input', { type: 'search', class: 'inp', tid: 'vocab-search', placeholder: t('searchWord'), 'aria-label': t('searchWord'), value: p.q || '' });
    search.addEventListener('input', () => { p.q = search.value; fill(); });
    host.append(h('div', { class: 'bar' },
      h('select', { class: 'inp', tid: 'vocab-lesson', 'aria-label': t('lesson'), on: { change: (e) => window.N5App.go('vocab', { tab: 'table', lesson: e.target.value }) } }, lessonOptions(lesson, true)),
      search, count), out);
    if (!A.hasVoice()) host.append(h('p', { class: 'note', tid: 'no-voice' }, t('noVoice')));
    fill();
  }

  function cardsTab(host, p) {
    const lesson = pickLesson(p) === 'all' ? 1 : pickLesson(p);
    const words = V.filter((w) => w.lesson === lesson);
    p.i = Math.min(Math.max(0, Number(p.i) || 0), words.length);
    const box = h('div', { class: 'deck' });
    const draw = () => {
      U.clear(box);
      if (p.i >= words.length) {
        const next = LESSONS[LESSONS.indexOf(lesson) + 1];
        box.append(h('div', { class: 'deck-end panel' }, U.art('cheer', 'mid'), h('div', null, h('h2', null, t('deckDone', { n: lesson })), h('p', { class: 'muted' }, t('deckDoneDesc')),
          h('div', { class: 'row' }, U.btn(t('practiseLesson'), { class: 'btn primary', on: { click: () => startPractice({ from: lesson, to: lesson, mode: 'mixed', count: 20 }) } }),
            U.btn(t('again'), { class: 'btn', on: { click: () => { p.i = 0; p.open = false; draw(); } } }),
            next ? U.btn(t('lessonN', { n: next }), { class: 'btn quiet', on: { click: () => window.N5App.go('vocab', { tab: 'cards', lesson: next }) } }, 'next') : null))));
        return;
      }
      const w = words[p.i];
      const step = (d) => { p.i += d; p.open = false; draw(); };
      const answer = (ok) => { U.recordAnswer('vocab', w.id, ok, { xp: false }); step(1); };
      box.append(
        h('div', { class: 'quiz-head' }, U.iconBtn('prev', t('previous'), { tid: 'card-prev', disabled: p.i === 0, on: { click: () => step(-1) } }), h('div', { class: 'meter' }, h('i', { style: 'width:' + (100 * p.i / words.length) + '%' })), h('span', { class: 'quiz-count' }, (p.i + 1) + ' / ' + words.length)),
        h('button', { type: 'button', class: 'flash' + (p.open ? ' open' : ''), tid: 'flash-card', 'aria-expanded': String(!!p.open), on: { click: () => { p.open = !p.open; draw(); box.querySelector('.flash').focus({ preventScroll: true }); } } },
          U.word(w, 'big'), p.open ? h('span', { class: 'flash-mean', tid: 'flash-meaning' }, U.meaning(w)) : h('span', { class: 'flash-tip' }, t('cardTip'))),
        h('div', { class: 'row center' }, A.speakButton(spoken(w)),
          U.btn(t('cardNo'), { class: 'btn', tid: 'card-no', on: { click: () => answer(false) } }),
          U.btn(t('cardYes'), { class: 'btn primary', tid: 'card-yes', on: { click: () => answer(true) } })));
    };
    host.append(h('div', { class: 'bar' }, h('select', { class: 'inp', tid: 'cards-lesson', 'aria-label': t('lesson'), on: { change: (e) => window.N5App.go('vocab', { tab: 'cards', lesson: e.target.value }) } }, lessonOptions(lesson, false)), h('span', { class: 'muted' }, t('cardsHint'))), box);
    draw();
  }

  function errorsTab(host) {
    const list = U.mistakes('vocab').map((id) => byId[id]).filter(Boolean);
    if (!list.length) {
      host.append(h('div', { class: 'blank panel', tid: 'errors-empty' }, U.art('read', 'mid'), h('div', null, h('h2', null, t('errorsEmpty')), h('p', { class: 'muted' }, t('errorsEmptyDesc')))));
      return;
    }
    host.append(h('div', { class: 'bar' }, U.btn(t('practiseThese', { n: Math.min(20, list.length) }), { class: 'btn primary', tid: 'errors-practice', on: { click: () => startPractice({ source: 'errors', mode: 'mixed', count: 20 }) } }), h('span', { class: 'muted' }, t('errorsRule'))), h('div', { class: 'tbl-wrap' }, table(list)));
  }

  function startPractice(c) {
    const words = c.source === 'errors' ? U.mistakes('vocab').map((id) => byId[id]).filter(Boolean) : V.filter((w) => w.lesson >= Math.min(c.from, c.to) && w.lesson <= Math.max(c.from, c.to));
    if (!words.length) return;
    const make = () => {
      const list = c.source === 'errors' ? U.mistakes('vocab').map((id) => byId[id]).filter(Boolean) : words;
      return buildSet(list.length ? list : words, c.mode, c.count);
    };
    const params = { tab: 'practice', lesson: c.from || 1, setup: c };
    window.N5App.go('vocab', params);
    P.start({ owner: 'vocab', questions: make(), again: make, onClose: () => window.N5App.go('vocab', c.source === 'errors' ? { tab: 'errors' } : params) });
    window.N5App.redraw();
  }
  function practiceTab(host, p) {
    if (P.active('vocab')) { P.mount(host); return; }
    const c = Object.assign({ from: pickLesson(p) === 'all' ? 1 : pickLesson(p), to: pickLesson(p) === 'all' ? 25 : pickLesson(p), mode: 'jp2uz-mcq', count: 20 }, p.setup);
    delete c.source;
    if (c.mode === 'jp2uz-type' && U.lang() !== 'uzb') c.mode = 'jp2uz-mcq';
    p.setup = c;
    const total = h('span', { class: 'muted' });
    const show = () => { total.textContent = t('wordsN', { n: V.filter((w) => w.lesson >= Math.min(c.from, c.to) && w.lesson <= Math.max(c.from, c.to)).length }); };
    const sel = (key, tid, list, num) => h('select', { class: 'inp', tid, on: { change: (e) => { c[key] = num ? Number(e.target.value) : e.target.value; show(); } } }, U.options(list, c[key]));
    show();
    host.append(h('div', { class: 'setup panel' }, U.art('write', 'mid'), h('div', { class: 'setup-form' },
      h('h2', null, t('practiceSetup')),
      h('div', { class: 'fields' },
        U.field(t('fromLesson'), sel('from', 'practice-from', LESSONS.map((n) => [n, String(n)]), true)), U.field(t('toLesson'), sel('to', 'practice-to', LESSONS.map((n) => [n, String(n)]), true)),
        U.field(t('mode'), sel('mode', 'practice-mode', MODES.map((m) => [m, t('mode_' + m), m === 'jp2uz-type' && U.lang() !== 'uzb']))),
        U.field(t('questions'), sel('count', 'practice-count', [10, 20, 30, 50].map((n) => [n, String(n)]), true))),
      h('div', { class: 'row' }, U.btn(t('start'), { class: 'btn primary', tid: 'start-vocab-practice', on: { click: () => startPractice(c) } }), total))));
  }

  function render(host, p) {
    const tab = TABS.some(([k]) => k === p.tab) ? p.tab : 'table';
    p.tab = tab;
    if (!(tab === 'practice' && P.active('vocab'))) {
      host.append(window.N5App.head('navVocab', 'vocabLead'), window.N5App.tabs('vocab', TABS, tab, { lesson: p.lesson || 1 }));
    }
    const body = h('div', { class: 'tab-body' });
    host.append(body);
    ({ table: tableTab, cards: cardsTab, errors: errorsTab, practice: practiceTab })[tab](body, p);
  }
  window.N5VocabView = { render, crumbs: (p) => [['navVocab', 'vocab', {}], p.tab && p.tab !== 'table' ? [TABS.find(([k]) => k === p.tab)[1]] : null], question, buildSet, MODES };
}());
