/* How to use the program, sources and licences. */
(function () {
  'use strict';
  const U = window.N5UI;
  const { h } = U;
  const t = (k, v) => window.N5_I18N.t(k, v);
  const link = (url, text) => h('a', { href: url, target: '_blank', rel: 'noopener' }, text || url);
  const item = (title, text, ...more) => h('div', { class: 'lic' }, h('h3', null, title), h('p', null, text), more);

  function render(host) {
    host.append(window.N5App.head('navAbout', 'aboutLead'),
      h('section', { class: 'panel prose' }, h('div', { class: 'about-top' }, h('div', null, h('h2', null, t('howTitle')), h('ul', { class: 'how' }, t('howList').map((x) => h('li', null, x)))), U.art('listen', 'mid'))),
      h('section', { class: 'panel prose', tid: 'author-profile' }, h('p', null, 'Author: ', link('https://github.com/abdulloh-io', 'abdulloh-io — GitHub profile'))),
      h('section', { class: 'panel prose' }, h('h2', null, t('dataTitle')), h('p', null, t('dataText')), h('div', { class: 'row' }, U.btn(t('progress'), { class: 'btn', tid: 'about-progress', on: { click: window.N5App.openProgress } }))),
      h('section', { class: 'panel prose', tid: 'licenses' }, h('h2', null, t('licTitle')),
        item(t('licCode'), t('licCodeText')),
        item(t('licContent'), t('licContentText'), h('p', null, link('https://creativecommons.org/licenses/by/4.0/'))),
        h('div', { class: 'lic', tid: 'kanjidic-attribution' }, h('h3', null, 'KANJIDIC2'), h('p', null, t('licKanjidic')),
          h('p', null, link('https://www.edrdg.org/pub/Nihongo/KANJIDIC/')), h('p', null, link('https://www.edrdg.org/kanjidic/kanjidic2.xml.gz')), h('p', null, link('https://www.edrdg.org/edrdg/licence.html')), h('p', null, link('https://creativecommons.org/licenses/by-sa/4.0/'))),
        item(t('licArt'), t('licArtText'), h('p', null, link('https://www.irasutoya.com/')), h('p', null, link('https://www.irasutoya.com/p/terms.html'))),
        item(t('licFonts'), t('licFontsText')),
        item(t('licVoice'), t('licVoiceText'))));
  }
  window.N5AboutView = { render, crumbs: () => [['navAbout', 'about', {}]] };
}());
