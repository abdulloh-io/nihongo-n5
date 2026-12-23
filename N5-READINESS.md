# N5 readiness: what this course covers and what it does not promise

This file is a candid audit guide, not a guarantee of a JLPT result.

## What the official level description says

The official JLPT describes N5 as understanding some basic Japanese: reading typical expressions and sentences written in hiragana, katakana, and basic kanji; understanding everyday/classroom conversations; and picking up necessary information from short, slowly spoken conversations. Vocabulary and grammar knowledge are also needed to perform those activities.

Official reference: [N5 linguistic competence summary](https://www.jlpt.jp/e/about/levelsummary.html). Official test sections/timing: [JLPT test composition](https://www.jlpt.jp/e/guideline/testsections.html). Official released examples and workbook information: [JLPT sample questions](https://www.jlpt.jp/e/samples/sampleindex.html).

The JLPT does not publish a closed, definitive list of every word and grammar point that may appear. A private course cannot promise that completing it will let someone answer every possible question.

## Current course inventory

- Beginner kana charts: hiragana, katakana, voiced kana, contracted sounds, and recall cards.
- 25 grammar units aligned to the broad beginner progression; each has source explanations, examples, reading/dialogue content, and a Russian extended teacher note.
- At least two contrastive grammar mistakes and two matching practice questions in each unit.
- 1,749 lesson exercises across multiple formats; 1,038 vocabulary entries and 300 kanji records.
- A 200-item original practice bank in vocabulary, kanji, grammar, reading, and listening; 20 repeatable 50-item draws and selected-lesson practice.

All practice questions in this course are independently authored. They are not claimed to be actual past JLPT items. Use the official page above for released official sample material; do not treat practice-bank scores as official scaled scores.

## Remaining gaps found by the audit

- The in-app mock is currently a 50-item adaptive practice draw, not a full-length exam replica. It does not use the official section clocks separately.
- The current 200-question bank covers the five broad skill areas, but its item-form mix is narrower than the full set of official sample formats; for example, the mock bank has many gap-choice questions and fewer distinct listening task formats.
- The newly expanded teacher notes are Russian-only; the existing lesson explanations remain translated in the other interface languages.

These are real limitations, not details to hide. The official JLPT publishes skill descriptions and sample formats rather than a closed vocabulary/kanji/grammar syllabus; check the official references above when planning the next course revision.

## Honest readiness checklist

Before booking, a learner should be able to do all of the following without relying on romaji or translations for every prompt:

1. Read hiragana and katakana at normal beginner pace, including small kana, long vowels, and voiced sounds.
2. Recognize the kanji and readings encountered in basic N5-style texts; distinguish readings from context rather than memorize isolated glosses only.
3. Understand beginner vocabulary in complete sentences, counters, time expressions, particles, and common verb/adjective forms.
4. Read short notices, messages, schedules, and everyday passages, and find both stated facts and simple relations between them.
5. Listen to short, slowly delivered everyday/classroom exchanges and identify who, where, when, what, and the needed action.
6. Complete official released sample questions and several fresh practice sets under time pressure, then review every wrong answer and explain why the correct choice fits.

A single pass through lessons is not enough evidence. Revisit mistakes, space reviews over multiple days, and use official released questions as an external check. Passing thresholds and scaled section scores belong to the official JLPT, not this app.

## Current audit checks

Run `node tests/validate-course.js` from the project folder. It verifies the 25-lesson structure, guide coverage, practice counts, unique question IDs, answer-option consistency in the mock bank, audio references, and source-section mapping. Browser regression and feature tests are run separately during releases.
