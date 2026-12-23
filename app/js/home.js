/* Start page: where to continue, the four sections with progress, items to repeat. */
(function () {
  'use strict';
  const U = window.N5UI;
  const { h } = U;
  const t = (k, v) => window.N5_I18N.t(k, v);
  const L = (x) => window.N5_I18N.L(x);

  function cell(ch, cls) { return h('span', { class: 'cell jp ' + (cls || ''), lang: 'ja', 'aria-hidden': 'true' }, h('span', null, ch)); }

  /** Label of the place where the user stopped. */
  function lastPlace(s) {
    const l = s.last;
    if (!l) return null;
    if (l.view === 'grammar' && l.params.topic) {
      const tp = window.N5_GRAMMAR.find((x) => x.id === l.params.topic);
      return tp ? L(tp.title) : null;
    }
    if (l.view === 'vocab' || l.view === 'kanji') {
      const n = Number(l.params.lesson);
      return t(l.view === 'vocab' ? 'navVocab' : 'navKanji') + (n ? ', ' + t('lessonN', { n }) : '');
    }
    return l.view === 'test' ? t('navTest') : null;
  }

  function render(host) {
    const s = U.loadState();
    const G = window.N5_GRAMMAR;
    const go = (view, params) => () => window.N5App.go(view, params || {});
    const place = lastPlace(s);
    const first = !place;

    host.append(h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('div', { class: 'hero-word', 'aria-hidden': 'true' }, ['日', '本', '語'].map((c) => cell(c))),
        h('h1', null, t('homeTitle')),
        h('p', { class: 'lead' }, t('homeLead', { words: window.N5_VOCAB.length, kanji: window.N5_KANJI.length })),
        h('div', { class: 'row' },
          first ? U.btn(t('homeStart'), { class: 'btn primary', tid: 'home-start', on: { click: go('vocab', { tab: 'cards', lesson: 1 }) } })
            : U.btn(t('homeContinue', { place }), { class: 'btn primary', tid: 'home-continue', on: { click: go(s.last.view, s.last.params) } }),
          h('button', { type: 'button', class: 'btn quiet', on: { click: go('about', {}) } }, t('homeHow')))),
      U.art('hello', 'hero-art')));

    host.append(h('section', { class: 'book-teaser panel' },
      h('img', { src: 'assets/book-cover.svg', alt: t('homeBookTitle'), class: 'book-teaser-cover' }),
      h('div', null, h('h2', null, t('homeBookTitle')), h('p', { class: 'muted' }, t('homeBookDesc')),
        U.btn(t('homeBookOpen'), { class: 'btn', on: { click: go('grammar', {}) } }))));

    const exTotal = G.reduce((n, x) => n + x.exercises.length, 0);
    const cards = [
      ['kana', 'あ', 'navKana', 'homeCardKanaDesc', 0, 1, 'homeKanaOpen'],
      ['vocab', '語', 'navVocab', 'homeCardVocabDesc', U.learned('vocab'), window.N5_VOCAB.length, 'homeWordsDone'],
      ['kanji', '字', 'navKanji', 'homeCardKanjiDesc', U.learned('kanji'), window.N5_KANJI.length, 'homeKanjiDone'],
      ['grammar', '文', 'navGrammar', 'grammarHomeDesc', U.learned('grammar'), exTotal, 'homeExDone'],
      ['test', '試', 'navTest', 'homeCardTestDesc', s.test1Best, 50, 'homeBest']
    ];
    host.append(h('section', { class: 'home-cards', 'aria-label': t('homeSections') }, cards.map(([view, ch, name, desc, done, total, label]) =>
      h('button', { type: 'button', class: 'home-card', tid: 'home-card-' + view, on: { click: go(view, {}) } },
        cell(ch, 'mid'),
        h('span', { class: 'hc-body' }, h('strong', null, t(name)), h('span', { class: 'hc-desc' }, t(desc)),
          h('span', { class: 'hc-prog' }, h('span', { class: 'meter thin' }, h('i', { style: 'width:' + Math.max(done ? 1.5 : 0, 100 * done / total) + '%' })), h('span', { class: 'hc-num' }, t(label, { n: done, total }))))))));

    const mv = U.mistakes('vocab').length, mk = U.mistakes('kanji').length;
    if (mv || mk) {
      host.append(h('section', { class: 'panel repeat' }, h('div', null, h('h2', null, t('homeRepeat')), h('p', { class: 'muted' }, t('homeRepeatDesc'))),
        h('div', { class: 'row' },
          mv ? U.btn(t('homeRepeatWords', { n: mv }), { class: 'btn', tid: 'home-repeat-vocab', on: { click: go('vocab', { tab: 'errors' }) } }) : null,
          mk ? U.btn(t('homeRepeatKanji', { n: mk }), { class: 'btn', tid: 'home-repeat-kanji', on: { click: go('kanji', { tab: 'practice', source: 'errors' }) } }) : null)));
    }
  }
  window.N5HomeView = { render, crumbs: () => [], cell };
}());
