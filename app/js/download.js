/* Official project links and download entry point. */
(function () {
  'use strict';
  const U = window.N5UI;
  const { h } = U;
  const t = (key) => window.N5_I18N.t(key);
  const SITE = 'https://abdulloh-io.github.io/nihongo-n5/';
  const REPO = 'https://github.com/abdulloh-io/nihongo-n5';
  const ZIP = 'https://github.com/abdulloh-io/nihongo-n5/archive/refs/heads/main.zip';
  const cards = [
    { title: 'dlSiteTitle', badge: 'dlSiteBadge', description: 'dlSiteDesc', action: 'dlSiteAction', href: SITE, image: 'docs/screenshots/home.png', alt: 'dlSiteAlt', icon: '↗' },
    { title: 'dlRepoTitle', badge: 'dlRepoBadge', description: 'dlRepoDesc', action: 'dlRepoAction', href: REPO, image: 'assets/download/github-repository.png', alt: 'dlRepoAlt', icon: '↗' },
    { title: 'dlZipTitle', badge: 'dlZipBadge', description: 'dlZipDesc', action: 'dlZipAction', href: ZIP, image: 'assets/download/project-zip.png', alt: 'dlZipAlt', icon: '↓' }
  ];
  function render(host) {
    host.append(window.N5App.head('dlTitle', 'dlLead'),
      h('section', { class: 'download-grid', 'aria-label': t('dlTitle') }, cards.map((c) =>
        h('article', { class: 'panel download-card' },
          h('div', { class: 'download-card-head' }, h('h2', null, t(c.title)), h('span', { class: 'download-badge ' + (c.badge === 'dlZipBadge' ? 'badge-neutral' : '') }, h('i', null), t(c.badge))),
          h('div', { class: 'download-image' }, h('img', { src: c.image, alt: t(c.alt), loading: 'lazy' })),
          h('p', { class: 'download-desc' }, t(c.description)),
          h('a', { class: 'btn primary download-action', href: c.href, target: '_blank', rel: 'noopener', ...(c.badge === 'dlZipBadge' ? { download: 'nihongo-n5-main.zip' } : {}) }, t(c.action), h('span', { 'aria-hidden': 'true' }, c.icon))
        ))),
      h('p', { class: 'download-note' }, t('dlNote')));
  }
  window.N5DownloadView = { render, crumbs: () => [['navDownload', 'download', {}]] };
}());
