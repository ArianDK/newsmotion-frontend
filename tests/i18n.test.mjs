import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEGAL, LEGAL_NB, FAQ, FAQ_NB} from '../assets/js/content.js';
import {LOCALIZED_LABELS, localizedData, sampleStory} from '../assets/js/data.js';
import {nb, translateText} from '../assets/js/i18n.js';

test('Bokmål translations cover key interface actions without changing English', () => {
  assert.ok(Object.keys(nb).length >= 220);
  for (const key of ['Sign in', 'Legal & Privacy', 'Voiceover recording', 'Record',
                     'Remove scene', 'Newspaper', 'Previous', 'Next', 'FAQ']) {
    assert.ok(Object.hasOwn(nb, key), `Missing Bokmål string: ${key}`);
  }
  assert.equal(translateText('Sign in', 'nb'), 'Logg inn');
  assert.equal(translateText(' Sign in ', 'nb'), ' Logg inn ');
  assert.equal(translateText('Sign in', 'en'), 'Sign in');
  assert.equal(translateText('An editor-authored sentence.', 'nb'), 'An editor-authored sentence.');
});

test('editorial copy changes affect Bokmål only', () => {
  const edits = [
    ['9:16 vertical', '9:16 format'],
    ['9:16 vertical, 1080 × 1920', '9:16 format, 1080 × 1920'],
    ['The editor stays in control.', 'Du beholder redaksjonell kontroll.'],
    ['Shape the storyboard', 'Generert storyboard'],
    ['Easy voiceover or synthetic voice', 'Stemmeopptak eller syntetisk stemme'],
  ];
  for (const [english, bokmal] of edits) {
    assert.equal(translateText(english, 'nb'), bokmal);
    assert.equal(translateText(english, 'en'), english);
  }
});

test('front-page feature heading has no redundant eyebrow in either language', () => {
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const feature = app.match(/<section class="sec" id="features"[\s\S]*?<\/section>/)?.[0];
  assert.ok(feature, 'Front-page feature section exists');
  assert.doesNotMatch(feature, /The editor’s desk \/ In control|<p class="eyebrow">/);
  assert.match(feature, /The editor stays in control\./);
  assert.equal(Object.hasOwn(nb, 'The editor’s desk / In control'), false);
});

test('legal and FAQ versions have matching structure, placeholders, and links', () => {
  assert.deepEqual(Object.keys(LEGAL_NB), Object.keys(LEGAL));
  for (const id of Object.keys(LEGAL)) {
    const source = LEGAL[id], translated = LEGAL_NB[id];
    assert.equal(translated.sec.length, source.sec.length, `${id} section count`);
    source.sec.forEach((section, i) => assert.equal(translated.sec[i][1].length, section[1].length));
    const count = page => page.sec.flatMap(section => section[1]).join(' ').match(/\[[^\]]+\]/g)?.length ?? 0;
    assert.equal(count(translated), count(source), `${id} draft placeholders`);
  }
  assert.equal(FAQ_NB.length, FAQ.length);
  FAQ.forEach(([question, answer], i) => {
    const urls = text => [...text.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(urls(FAQ_NB[i][1]), urls(answer), `FAQ link ${i}`);
    assert.ok(FAQ_NB[i][0].length > 0 && question.length > 0);
  });
});

test('newsroom controls have stable IDs and reversible locale labels', () => {
  const en = localizedData('en'), no = localizedData('nb');
  assert.deepEqual(en.MOTIONS.map(x => x[0]), no.MOTIONS.map(x => x[0]));
  assert.deepEqual(en.FONTS.map(x => x.id), no.FONTS.map(x => x.id));
  assert.deepEqual(en.FX.map(x => x[0]), no.FX.map(x => x[0]));
  assert.equal(en.TRACKS.length, no.TRACKS.length);
  assert.notEqual(en.MOTIONS[0][1], no.MOTIONS[0][1]);
  assert.notEqual(en.TRACKS[0], no.TRACKS[0]);
  assert.equal(en.FONTS[0].label, LOCALIZED_LABELS.en.FONTS[en.FONTS[0].id]);
  no.MOTIONS[0][1] = 'edited';
  assert.equal(localizedData('nb').MOTIONS[0][1], 'Automatisk');
});

test('front-page process preview uses generic article URL and bilingual continue label', () => {
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const flow = app.match(/<section class="sec" id="flow"[\s\S]*?<\/section>/)?.[0];
  assert.ok(flow);
  assert.match(flow, /https:\/\/www\.yourpaper\.com\/article\/…/);
  assert.doesNotMatch(flow, /https:\/\/www\.dinavis\.no\/dinartikkel\/…/);
  assert.equal(translateText('https://www.yourpaper.com/article/…', 'nb'), 'https://www.dinavis.no/dinartikkel/…');
  assert.equal(translateText('https://www.yourpaper.com/article/…', 'en'), 'https://www.yourpaper.com/article/…');
  assert.match(flow, /class="b">Continue \$\{ico\('arrow',12\)\}/);
  assert.equal(translateText('Continue ', 'nb'), 'Fortsett ');
  assert.equal(translateText('Continue ', 'en'), 'Continue ');
});

test('front-page sample story and animated captions follow the selected language', () => {
  const no = sampleStory('nb'), en = sampleStory('en');
  assert.equal(no.title, 'Voksne tar fagbrev i stadig større grad');
  assert.equal(en.title, 'More adults are earning trade certificates');
  assert.equal(no.scenes.length, 5);
  assert.equal(en.scenes.length, no.scenes.length);
  assert.notEqual(en.kicker, no.kicker);
  assert.notEqual(en.byline, no.byline);
  assert.notEqual(en.readMore, no.readMore);
  for (let i = 0; i < en.scenes.length; i++) {
    assert.ok(en.scenes[i].text.length > 30);
    assert.notEqual(en.scenes[i].text, no.scenes[i].text);
    assert.equal(en.scenes[i].img, no.scenes[i].img);
    assert.equal(en.scenes[i].motion, no.scenes[i].motion);
  }
  assert.equal(sampleStory('nb'), no);
});
