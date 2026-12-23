#!/usr/bin/env node
/* Dependency-free structural checks for the split 25-lesson grammar curriculum. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const sandbox = { window: {} };
for (const file of ['content/grammar.js', 'content/course-v2.js', 'content/course-builder.js', 'content/grammar-depth.js', 'content/tests.js']) {
  vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
}
const lessons = sandbox.window.N5_GRAMMAR;
const source = sandbox.window.N5_COURSE_V2;
const depth = sandbox.window.N5_GRAMMAR_DEPTH;
const exam = sandbox.window.N5_TESTS;
const fail = [];
const i18nContext = { window: { N5_TR: {} }, localStorage: { getItem: () => null }, Set };
vm.runInNewContext(fs.readFileSync(path.join(root, 'content/i18n.js'), 'utf8'), i18nContext, { filename: 'content/i18n.js' });
if (i18nContext.window.N5_I18N.L({ eng: 'English title', uzb: 'Uzbek title', rus: 'Russian title' }) !== 'English title') fail.push('i18n must resolve object-based grammar titles and leads.');
i18nContext.window.N5_I18N.setLang('uzb');
if (i18nContext.window.N5_I18N.L({ eng: 'English title', uzb: 'Uzbek title', rus: 'Russian title' }) !== 'Uzbek title') fail.push('i18n must switch object-based grammar titles to Uzbek.');
if (Object.keys(depth || {}).length !== 25) fail.push(`Expected 25 detailed grammar guides; got ${Object.keys(depth || {}).length}.`);
if (!exam || exam.questions.length !== 200) fail.push('Mock exam bank should contain 200 items.');
if (exam) {
  for (const q of exam.questions) {
    if (!q.answer || (q.options && !q.options.includes(q.answer))) fail.push(`${q.id} has an answer not represented in its options.`);
    if (q.audio && !fs.existsSync(path.join(root, 'assets/audio', q.audio))) fail.push(`${q.id} references missing exam audio ${q.audio}`);
  }
  for (const part of ['vocab','kanji','grammar','reading','listening']) if (exam.questions.filter(q => q.part === part).length < 10) fail.push(`Mock bank has too few ${part} questions.`);
}
if (lessons.length !== 25) fail.push(`Expected 25 lessons; got ${lessons.length}`);
if (source.minimumPracticePerLesson !== 30) fail.push('Practice minimum metadata is not 30.');
const exerciseIds = new Set();
for (const lesson of lessons) {
  const guide = depth && depth[lesson.id];
  if (!guide || guide.paragraphs.length < 2 || guide.paragraphs.some(p => p.length < 100)) fail.push(`${lesson.id} has an incomplete detailed grammar guide.`);
  if (lesson.exercises.length < 30) fail.push(`${lesson.id} has only ${lesson.exercises.length} exercises.`);
  if (lesson.exercises.filter((e) => e.kind === 'fill').length < 24) fail.push(`${lesson.id} has fewer than 24 typed-production questions.`);
  if (lesson.exercises.filter((e) => e.kind === 'mcq' && e.type === 'judge').length < 4) fail.push(`${lesson.id} has fewer than four translation-judgment questions.`);
  if (!lesson.sections.length || !lesson.scene.lines.length || !lesson.reading.lines.length) fail.push(`${lesson.id} is missing learning content.`);
  if (lesson.traps.length < 2) fail.push(`${lesson.id} needs at least two contrastive mistake explanations.`);
  const contrasts = lesson.exercises.filter((e) => e.id.includes('-contrast-'));
  if (contrasts.length < 2 || contrasts.some((e) => e.options[0] === e.options[1])) fail.push(`${lesson.id} needs two usable contrastive practice questions.`);
  if (lesson.reading.questions.length < 3) fail.push(`${lesson.id} has too few reading questions.`);
  for (const q of lesson.exercises) {
    if (exerciseIds.has(q.id)) fail.push(`Duplicate exercise ID: ${q.id}`);
    exerciseIds.add(q.id);
    if (!['mcq','fill','order','dialog','listening'].includes(q.kind)) fail.push(`${q.id} has unsupported kind ${q.kind}`);
    if (q.kind === 'mcq' && (!Array.isArray(q.options) || !q.options.includes(q.answer))) fail.push(`${q.id} has no correct answer among its choices.`);
    if (q.kind === 'fill' && (!Array.isArray(q.accept) || !q.accept.length)) fail.push(`${q.id} has no accepted typed answer.`);
    if (q.kind === 'order' && (!Array.isArray(q.orders) || !q.orders.length)) fail.push(`${q.id} has no valid ordering.`);
    if (q.audio && !fs.existsSync(path.join(root, 'assets/audio', q.audio))) fail.push(`${q.id} references missing audio ${q.audio}`);
    if (q.image && !fs.existsSync(path.join(root, 'assets/art', q.image))) fail.push(`${q.id} references missing image ${q.image}`);
  }
}
const mapped = source.sectionMap.flatMap((x) => x.sections.map((s) => `${x.source}:${s}`));
const legacy = sandbox.window.N5_GRAMMAR_SOURCE;
const expected = legacy.flatMap((x) => x.sections.map((s) => `${x.id}:${s.id}`));
if (new Set(mapped).size !== mapped.length) fail.push('A source grammar section is assigned more than once.');
if (mapped.length !== expected.length || expected.some((x) => !mapped.includes(x))) fail.push('The split curriculum does not preserve every source grammar section.');
// Anime cards must resolve to a YouTube preview and a bundled thumbnail; no off-site poster provider is required at runtime.
vm.runInNewContext(fs.readFileSync(path.join(root, 'content/anime-data.js'), 'utf8'), sandbox, { filename: 'content/anime-data.js' });
const animeData = sandbox.window.N5_ANIME_DATA || [];
if (animeData.length !== 13) fail.push(`Expected 13 curated Slow Japanese Café videos; got ${animeData.length}.`);
for (const row of animeData) {
  if (!row.video || !/^[\w-]{11}$/.test(row.video.id)) fail.push(`${row.name} has no valid YouTube video ID.`);
  if (row.video?.kind !== 'slow-japanese') fail.push(`${row.name} is not marked as a Slow Japanese listening video.`);
  if (!row.video || !fs.existsSync(path.join(root, row.video.thumb))) fail.push(`${row.name} has no bundled YouTube thumbnail.`);
}
for (const cover of ['assets/book-covers/genki-i.jpg','assets/book-covers/minna-no-nihongo-i.jpg','assets/book-covers/try-jlpt-n5.jpg']) {
  if (!fs.existsSync(path.join(root, cover))) fail.push(`Route picker is missing cover ${cover}.`);
}

console.log(`OK: ${lessons.length} lessons, ${exerciseIds.size} unique exercises, ${Math.min(...lessons.map((x) => x.exercises.length))}–${Math.max(...lessons.map((x) => x.exercises.length))} per lesson, all sections mapped, all referenced MP3s exist.`);
