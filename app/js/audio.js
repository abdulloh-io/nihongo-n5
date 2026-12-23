/* Playback of the bundled MP3 files, and of the Japanese voice of the operating system when there is one. */
(function () {
  'use strict';
  const U = window.N5UI;
  const player = new Audio();
  player.preload = 'auto';
  let owner = null;              // button that started the sound
  let slow = false;

  function mark(on) {
    if (!owner) return;
    owner.classList.toggle('playing', on);
    const old = owner.querySelector('.ico');
    if (old) old.replaceWith(U.icon(on ? 'stop' : owner.dataset.ico || 'play'));
    if (!on) owner = null;
  }
  function stop() {
    player.pause();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    mark(false);
  }
  player.addEventListener('ended', () => mark(false));

  function play(file, button) {
    const again = owner && owner === button;
    stop();
    if (again) return;
    owner = button || null;
    player.src = new URL('assets/audio/' + file, location.href).href;
    player.playbackRate = slow ? 0.75 : 1;
    mark(true);
    player.play().catch((e) => {
      if (e && e.name === 'AbortError') return;
      mark(false);
      if (e && e.name === 'NotAllowedError') return;   // the browser forbids sound that starts by itself; the button works
      U.toast(window.N5_I18N.t('audioFailed'));
    });
  }
  /** Round play button for an MP3 file. */
  function button(file, attrs) {
    const label = window.N5_I18N.t('listen');
    const b = U.iconBtn('play', label, Object.assign({ class: 'ibtn play', data: { audio: file } }, attrs));
    b.addEventListener('click', (e) => { e.stopPropagation(); play(file, b); });
    return b;
  }
  function slowButton() {
    const b = U.h('button', { type: 'button', class: 'chip' + (slow ? ' on' : ''), 'aria-pressed': String(slow), tid: 'audio-slow' }, window.N5_I18N.t('slower'));
    b.addEventListener('click', () => {
      slow = !slow;
      player.playbackRate = slow ? 0.75 : 1;
      b.classList.toggle('on', slow);
      b.setAttribute('aria-pressed', String(slow));
    });
    return b;
  }

  /* Voice of the operating system, only for single words. */
  let voice = null;
  function findVoice() {
    if (!window.speechSynthesis) return;
    const before = voice;
    voice = window.speechSynthesis.getVoices().find((v) => v.localService && /^ja/i.test(v.lang)) || null;
    if (!before !== !voice) document.dispatchEvent(new CustomEvent('n5:voice'));
  }
  if (window.speechSynthesis) {
    findVoice();
    window.speechSynthesis.addEventListener('voiceschanged', findVoice);
  }
  function speakButton(text) {
    if (!voice) return null;
    const b = U.iconBtn('speak', window.N5_I18N.t('listen'), { class: 'ibtn speak', data: { ico: 'speak' } });
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      const again = owner === b;
      stop();
      if (again) return;
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.9;
      owner = b;
      mark(true);
      u.onend = u.onerror = () => { if (owner === b) mark(false); };
      window.speechSynthesis.speak(u);
    });
    return b;
  }

  window.N5Audio = { play, stop, button, slowButton, speakButton, hasVoice: () => !!voice, player };
}());
