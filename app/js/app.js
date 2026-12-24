/* Navigation, language, theme and the progress window. */
(function () {
  'use strict';
  const U = window.N5UI, A = window.N5Audio, P = window.N5Practice, I = window.N5_I18N;
  const { h } = U;
  const t = (k, v) => I.t(k, v);
  const VIEWS = { home: window.N5HomeView, vocab: window.N5VocabView, kana: window.N5KanaView, kanji: window.N5KanjiView, grammar: window.N5GrammarView, test: window.N5TestView, about: window.N5AboutView, download: window.N5DownloadView, anime: window.N5AnimeView };
  const NAV = { home: 'navHome', vocab: 'navVocab', kana: 'navKana', kanji: 'navKanji', grammar: 'navGrammar', test: 'navTest', about: 'navAbout', download: 'navDownload', anime: 'navAnime' };
  const HTML_LANG = { eng: 'en', uzb: 'uz', rus: 'ru' };
  const $ = (id) => document.getElementById(id);
  let cur = { view: 'home', params: {} };

  /** byUser=false redraws the open page (after a change of language) without losing answers or position. */
  function showView(view, params, byUser) {
    const name = VIEWS[view] ? view : 'home';
    if (byUser !== false) { P.end(); A.stop(); }
    cur = { view: name, params: params || {} };
    const host = U.clear($('view'));
    host.className = 'view-' + name;
    VIEWS[name].render(host, cur.params);
    frame();
  }
  /** The browser's Back button and page reload: every opened page is an entry in the history of the tab. */
  function remember(how, page) {
    const params = Object.assign({}, page.params);
    delete params.strokes;       // a drawing is not kept
    try { history[how]({ view: page.view, params }, ''); } catch (e) { /* the program works without it */ }
  }
  function go(view, params, keepScroll) {
    const page = { view, params: Object.assign({}, params) };
    remember('replaceState', cur);   // the page being left, exactly as it is now
    remember('pushState', page);
    showView(page.view, page.params, true);
    if (!keepScroll) window.scrollTo(0, 0);
    if (view !== 'home' && view !== 'about') {
      const s = U.loadState(), p = cur.params;
      s.last = { view, params: { tab: p.tab === 'practice' || p.tab === 'errors' ? undefined : p.tab, lesson: p.lesson, topic: p.topic } };
      U.saveState();
    }
  }
  function redraw() { const y = window.scrollY; showView(cur.view, cur.params, false); window.scrollTo(0, y); }

  /* ---------- frame around the page ---------- */
  function frame() {
    const s = U.loadState();
    document.documentElement.lang = HTML_LANG[I.lang];
    document.documentElement.dataset.theme = s.theme;
    document.documentElement.dataset.furi = s.furigana ? 'on' : 'off';
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.querySelector('span').textContent = t(NAV[b.dataset.view]);
      const on = b.dataset.view === cur.view;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('.lang-btn').forEach((b) => { const on = b.dataset.lang === I.lang; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    document.querySelector('.lang').setAttribute('aria-label', t('language'));
    const list = VIEWS[cur.view].crumbs(cur.params).filter(Boolean);
    const c = U.clear($('crumbs'));
    list.forEach(([key, view, params, label], i) => {
      const text = label || t(key);
      if (i) c.append(h('span', { class: 'sep', 'aria-hidden': 'true' }, '/'));
      c.append(i < list.length - 1 ? h('button', { type: 'button', class: 'crumb', on: { click: () => go(view, params) } }, text) : h('span', { class: 'crumb here' }, text));
    });
    const furi = U.clear($('btn-furi'));
    furi.append(h('ruby', { class: 'jp', lang: 'ja' }, '漢', h('rt', null, 'かん')), h('span', { class: 'tool-text' }, t('furigana')));
    furi.setAttribute('aria-pressed', String(s.furigana));
    furi.title = t(s.furigana ? 'furiganaHide' : 'furiganaShow');
    const theme = U.clear($('btn-theme'));
    theme.append(U.icon(s.theme === 'dark' ? 'sun' : 'moon'), h('span', { class: 'tool-text' }, t(s.theme === 'dark' ? 'themeLight' : 'themeDark')));
    $('footer').textContent = t('footer');
    level();
  }
  function level() {
    const s = U.loadState(), v = U.levelInfo(s.xp);
    U.clear($('level')).append(h('span', { class: 'level-top' }, h('b', null, t('levelN', { n: v.level })), h('span', null, s.xp + ' XP')), h('span', { class: 'meter thin' }, h('i', { style: 'width:' + 100 * v.part + '%' })),
      h('span', { class: 'level-sub' }, t('streakN', { n: s.streak })));
    $('level').title = t('progress');
  }

  /* shared page parts */
  const head = (title, lead) => h('header', { class: 'head' }, h('h1', null, t(title)), h('p', { class: 'lead' }, t(lead)));
  const tabs = (view, list, current, params) => h('div', { class: 'tabs', role: 'tablist' }, list.map(([key, label]) =>
    h('button', { type: 'button', class: 'tab' + (key === current ? ' on' : ''), role: 'tab', 'aria-selected': String(key === current), tid: view + '-tab-' + key, on: { click: () => go(view, Object.assign({}, params, { tab: key }), true) } }, t(label))));

  /* ---------- progress ---------- */
  function openProgress() {
    U.modal({
      tid: 'progress-modal',
      render: () => {
        const s = U.loadState(), v = U.levelInfo(s.xp);
        const ex = window.N5_GRAMMAR.reduce((n, x) => n + x.exercises.length, 0);
        const row = (label, value) => h('div', null, h('dt', null, label), h('dd', null, value));
        const file = h('input', { type: 'file', accept: '.json,application/json', hidden: true, tid: 'import-file', on: { change: (e) => { if (e.target.files[0]) importFile(e.target.files[0]); e.target.value = ''; } } });
        return {
          title: t('progress'),
          body: [
            h('dl', { class: 'stats' }, row(t('levelN', { n: v.level }), s.xp + ' / ' + v.to + ' XP'), row(t('streak'), s.streak), row(t('bestStreak'), s.bestStreak), row(t('navVocab'), U.learned('vocab') + ' / ' + window.N5_VOCAB.length),
              row(t('navKanji'), U.learned('kanji') + ' / ' + window.N5_KANJI.length), row(t('navGrammar'), U.learned('grammar') + ' / ' + ex), row(t('bestScore'), s.test1Runs ? s.test1Best + ' / 50' : '–')),
            h('p', { class: 'muted' }, t('progressText')), file],
          actions: [
            U.btn(t('exportJson'), { class: 'btn primary', tid: 'export-progress', on: { click: exportFile } }, 'save'), U.btn(t('importJson'), { class: 'btn', tid: 'import-progress', on: { click: () => file.click() } }, 'load'),
            U.btn(t('reset'), { class: 'btn danger', tid: 'reset-progress', on: { click: reset } }, 'trash')]
        };
      }
    });
  }
  function exportFile() {
    const s = U.loadState();
    const url = URL.createObjectURL(new Blob([JSON.stringify(Object.assign({ app: 'nihongo-n5', saved: U.today() }, s), null, 1)], { type: 'application/json' }));
    const a = h('a', { href: url, download: 'nihongo-n5-' + U.today() + '.json' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  function apply(raw) {
    const s = U.replaceState(raw);
    I.setLang(s.lang);
    showView('home', {}, true);
    U.redrawModal();
  }
  async function importFile(file) {
    let raw = null;
    try { raw = JSON.parse(await file.text()); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object' || raw.app !== 'nihongo-n5' || !raw.vocab) { U.toast(t('importBad')); return; }
    if (!(await U.confirmBox('importTitle', 'importAsk', 'importJson'))) return;
    apply(raw);
    U.toast(t('importDone'));
  }
  async function reset() {
    if (!(await U.confirmBox('resetTitle', 'resetAsk', 'reset'))) return;
    const s = U.loadState();
    apply({ lang: s.lang, theme: s.theme, furigana: s.furigana });
    U.toast(t('resetDone'));
  }

  /* ---------- start ---------- */
  function boot() {
    const s = U.loadState();
    document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => go(b.dataset.view, {})));
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => I.setLang(b.dataset.lang)));
    I.onChange((lang) => { U.loadState().lang = lang; U.saveState(); redraw(); U.redrawModal(); });
    $('btn-theme').addEventListener('click', () => { const x = U.loadState(); x.theme = x.theme === 'dark' ? 'light' : 'dark'; U.saveState(); frame(); if (cur.view === 'kanji' && cur.params.tab === 'write') redraw(); });
    $('btn-furi').addEventListener('click', () => { const x = U.loadState(); x.furigana = !x.furigana; U.saveState(); frame(); });
    $('level').addEventListener('click', openProgress);
    document.addEventListener('n5:progress', level);
    document.addEventListener('n5:saved', () => { if (P.active(cur.view)) level(); else redraw(); });
    document.addEventListener('n5:voice', () => { if (cur.view === 'vocab' && !P.active('vocab')) redraw(); });
    window.addEventListener('popstate', (e) => { const x = e.state || {}; U.closeModal(); showView(x.view, x.params, true); });
    window.addEventListener('beforeunload', () => remember('replaceState', cur));
    if (s.lang !== I.lang) s.lang = I.lang;
    const open = history.state || {};
    showView(open.view, open.params, true);
    window.__N5_READY = true;
  }
  window.N5App = { showView, go, redraw, head, tabs, openProgress, get view() { return cur.view; }, get params() { return cur.params; } };
  boot();
}());
