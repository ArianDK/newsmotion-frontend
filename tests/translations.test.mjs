import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEGAL, LEGAL_NB, FAQ, FAQ_NB} from '../assets/js/content.js';
import {LOCALIZED_LABELS, localizedData, sampleStory} from '../assets/js/data.js';
import {nb, translateText} from '../assets/js/translations.js';
import * as welcome from '../assets/js/intro.js';
import * as scroll from '../assets/js/scroll.js';
const {WELCOME_KEY, shouldShowWelcome} = welcome;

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

test('landing tagline uses the same accent as the login headline in both locales', () => {
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  assert.match(css, /\.lp \.display em,\.login-page \.login-art \.display em\{color:#c94b58\}/);
  assert.equal(translateText('in motion.', 'nb'), 'i bevegelse.');
  assert.equal(translateText('starts here.', 'nb'), 'starter her.');
});

test('tab title and landing audience label stay concise in both languages', () => {
  const entry = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  assert.match(entry, /<title>NewsMotion<\/title>/);
  assert.match(app, /document\.title='NewsMotion'/);
  assert.match(app, /<div class="edition-line up"><span>For the newsroom<\/span>/);
  assert.doesNotMatch(app, /NewsMotion \/ For the newsroom/);
  assert.equal(translateText('For the newsroom', 'nb'), 'For redaksjonen');
  assert.equal(translateText('For the newsroom', 'en'), 'For the newsroom');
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

test('login matches the supplied cream two-column composition without removing the navbar', () => {
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  const login = app.slice(app.indexOf('VIEWS.login='), app.indexOf('/* ---------- FRONT PAGE'));
  assert.match(login, /\$\{publicHeader\(false\)\}/);
  assert.match(login, /login-art/);
  assert.match(login, /Video tools for Norwegian newsrooms\. Create, edit and publish news videos with text, images and voice\./);
  assert.match(login, /id="demo-password"[^>]*type="password"/);
  assert.match(login, /data-act="password-visibility"/);
  assert.match(css, /\.login-page\{background:/);
  assert.match(css, /\.login-page \.login\{[^}]*max-width:960px;[^}]*grid-template-columns:/);
  assert.match(css, /\.login-page \.login-art\{[^}]*background:transparent/);
});

test('login headline matches the supplied two-line Norwegian treatment in both locales', () => {
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  const login = app.slice(app.indexOf('VIEWS.login='), app.indexOf('/* ---------- FRONT PAGE'));
  assert.match(login, /<h1 class="display"><span>Your next story<\/span><em>starts here\.<\/em><\/h1>/);
  assert.equal(translateText('Your next story', 'nb'), 'Din neste historie');
  assert.equal(translateText('starts here.', 'nb'), 'starter her.');
  assert.match(css, /\.login-page \.login-art \.display span,\.login-page \.login-art \.display em\{display:block/);
});

test('login reference copy and optional demo password are bilingual', () => {
  assert.equal(translateText('Video tools for Norwegian newsrooms. Create, edit and publish news videos with text, images and voice.', 'nb'),
    'Videoverktøy for norske redaksjoner. Lag, rediger og publiser nyhetsvideoer med tekst, bilder og tale.');
  assert.equal(translateText('Password', 'nb'), 'Passord');
  assert.equal(translateText('Optional demo field; nothing is sent or saved.', 'nb'), 'Valgfritt demofelt; ingenting sendes eller lagres.');
  assert.equal(translateText('Show password', 'nb'), 'Vis passord');
  assert.equal(translateText('Hide password', 'nb'), 'Skjul passord');
});

test('demo password visibility toggles without entering the sign-in validation flow', () => {
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  assert.match(app, /'password-visibility'\(t\)\{const field=\$\('#demo-password'\)/);
  assert.match(app, /t\.setAttribute\('aria-pressed',String\(show\)\)/);
  assert.match(app, /t\.setAttribute\('aria-label',text\(show\?'Hide password':'Show password'\)\)/);
  assert.doesNotMatch(app.slice(app.indexOf("if(e.target.id==='loginform')")), /\$\('#demo-password'\)\.value/);
});

test('all desktop navbar rules sit on the logo centerline', () => {
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  const ornaments = css.match(/\.lp-nav::before,\.lp-nav::after,\.appbar-in::before,\.appbar-in::after\{([^}]*)\}/)?.[1] || '';
  assert.match(ornaments, /top:50%;transform:translateY\(-50%\)/);
  assert.doesNotMatch(ornaments, /bottom:11px/);
  assert.match(css, /\.lp-nav::before,\.appbar-in::before\{left:auto;right:calc\(50% \+ 140px\)\}/);
  assert.match(css, /\.lp-nav::after,\.appbar-in::after\{right:auto;left:calc\(50% \+ 140px\)\}/);
  assert.doesNotMatch(css, /\.appbar-in::before\{left:0\}|\.appbar-in::after\{right:0\}/);
});

test('home, login, and workspace mastheads share one safe line length', () => {
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  const shared = css.match(/\.lp-nav::before,\.lp-nav::after,\.appbar-in::before,\.appbar-in::after\{([^}]*)\}/)?.[1] || '';
  assert.match(shared, /width:max\(0px,min\(440px,calc\(50vw - 140px - max\(var\(--header-actions-width,220px\),220px\) - clamp\(24px,5vw,88px\) - 24px\)\)\)/);
  assert.doesNotMatch(css, /\.login-page \.appbar-in::before|\.appbar-in:has\(\.appbar-right\)::before/);
});

test('masthead controls leave a measured gap beside paired rules', () => {
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  assert.match(css, /\.appbar-in\{[^}]*max-width:none;[^}]*justify-content:flex-end/);
  assert.match(css, /max\(var\(--header-actions-width,220px\),220px\)/);
  assert.match(app, /setProperty\('--header-actions-width',/);
  assert.match(app, /new ResizeObserver\(update\)/);
  assert.match(app, /refreshHeader\(\).*measureHeaderActions/);
});

test('desktop masthead rules have a shorter cap and header controls sit inward from the edge', () => {
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  const common = css.match(/\.lp-nav::before,\.lp-nav::after,\.appbar-in::before,\.appbar-in::after\{([^}]*)\}/)?.[1] || '';
  assert.match(common, /min\(440px,calc\(50vw - 140px/);
  assert.match(css, /@media\(max-width:1100px\)\{\.lp-nav::before,\.lp-nav::after,\.appbar-in::before,\.appbar-in::after\{display:none\}\}/);
  assert.match(css, /\.appbar-in\{[^}]*padding-inline:clamp\(24px,5vw,88px\)/);
  assert.match(css, /@media\(max-width:720px\)[\s\S]*?\.appbar-in\{padding-inline:16px\}/);
});

test('landing navbar hides on the first downward scroll and returns on upward scroll', () => {
  let state = {y:0, travel:0, hidden:false};
  const step = y => {state = scroll.nextNavState(state, {y});};
  step(3);
  assert.equal(state.hidden, false); // Ignore subpixel or tiny top-edge movement.
  step(12);
  assert.equal(state.hidden, true); // Still well inside the opening hero.
  step(15);
  assert.equal(state.hidden, true);
  step(3);
  assert.equal(state.hidden, false);
  step(0);
  assert.equal(state.hidden, false);
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  assert.match(app, /nextNavState\(/);
  assert.match(css, /\.lp-bar\.nav-hidden\{transform:translate3d\(0,calc\(-100% - env\(safe-area-inset-top,0px\)\),0\)\}/);
  assert.match(css, /prefers-reduced-motion:reduce[\s\S]*?\.lp-bar\.nav-hidden\{transform:none/);
});

test('welcome intro is claimable once per browser, only for the home page', () => {
  const values = new Map();
  const storage = {getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value)};
  assert.equal(shouldShowWelcome({route:'login', storage}), false);
  assert.equal(shouldShowWelcome({route:'home', reducedMotion:true, storage}), false);
  assert.equal(values.size, 0);
  assert.equal(shouldShowWelcome({route:'home', storage}), true);
  assert.equal(values.get(WELCOME_KEY), '1');
  assert.equal(shouldShowWelcome({route:'home', storage}), false);
  assert.equal(shouldShowWelcome({route:'home', storage:{getItem(){throw Error('blocked')}}}), false);
  assert.equal(shouldShowWelcome({route:'home', storage:{getItem(){return null},setItem(){throw Error('blocked')}}}), false);
});

test('welcome wordmark reaches the real header logo as the curtain lifts', () => {
  const source = {left:350, top:220, width:560, height:96};
  const header = {left:546, top:25, width:171, height:30};
  const path = welcome.headerFlightGeometry(source, header);
  assert.equal(path.scale, header.height / source.height);
  assert.equal(source.left + path.dx, header.left);
  assert.equal(source.top + path.dy, header.top);
  assert.equal(source.height * path.scale, header.height);
  const intro = readFileSync(new URL('../assets/js/intro.js', import.meta.url), 'utf8');
  assert.match(intro, /root\.querySelector\('\.lp-nav \.brand \.wm'\)/);
  assert.doesNotMatch(intro, /root\.querySelector\('\.foot'\)/);
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  assert.match(css, /\.welcome-intro\.is-opening\{transform:translate3d\(0,-100%,0\)\}/);
  assert.match(css, /\.welcome-flight\{[^}]*display:flex;align-items:center/);
  assert.match(css, /\.welcome-flight\.is-flying \.wm\{font-weight:600;letter-spacing:-\.02em\}/);
  assert.match(css, /\.welcome-flight\.is-flying\{transform:translate3d\(var\(--flight-x\),var\(--flight-y\),0\) scale\(var\(--flight-scale\)\)/);
});

test('welcome reveal is shorter and keeps the landing layout stationary at handoff', () => {
  const intro = readFileSync(new URL('../assets/js/intro.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  assert.match(intro, /holdTimer = setTimeout\(open, 1700\)/);
  assert.match(css, /html\.welcome-pending,html\.welcome-active\{scrollbar-gutter:stable\}/);
  assert.match(css, /\.welcome-intro\{[^}]*transition:transform \.86s/);
  assert.match(css, /\.welcome-flight\{[^}]*transition:transform \.86s/);
});

test('welcome intro pre-paint gate and dismiss control are present', () => {
  const entry = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  assert.match(entry, /welcome-pending/);
  assert.match(entry, /newsmotion\.welcome\.v1/);
  assert.match(app, /startWelcomeIntro/);
});

test('every distinct route change uses Focus Shift with reduced-motion and API fallback', () => {
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../assets/css/editorial.css', import.meta.url), 'utf8');
  assert.match(app, /const animate=lastRoute!==null&&r!==lastRoute&&!keep&&document\.visibilityState==='visible'&&!matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
  assert.match(app, /if\(animate&&document\.startViewTransition\)\{[\s\S]*?classList\.add\('page-transition','focus-shift'\)/);
  assert.match(app, /if\(r==='login'\)document\.documentElement\.classList\.add\('focus-to-login'\)/);
  assert.match(app, /if\(lastRoute==='login'\)document\.documentElement\.classList\.add\('focus-from-login'\)/);
  assert.match(app, /activeTransition\.skipTransition\(\)/);
  assert.match(app, /document\.documentElement\.classList\.remove\('page-transition','focus-shift','focus-to-login','focus-from-login','focus-to-home','focus-from-home'\)/);
  assert.doesNotMatch(app, /root\.classList\.add\('page-enter'\)/);
  assert.match(css, /--page-transition-duration:550ms;--page-transition-easing:cubic-bezier\(\.22,1,\.36,1\)/);
  assert.match(css, /html\.focus-shift::view-transition-old\(root\)/);
  assert.match(css, /html\.focus-shift::view-transition-new\(root\)/);
  assert.match(css, /html\.focus-shift::view-transition-old\(site-masthead\),html\.focus-shift::view-transition-new\(site-masthead\)\{animation:none/);
  assert.match(css, /@keyframes focusShiftOut\{from\{opacity:1;transform:scale\(1\);filter:blur\(0\)\}to\{opacity:0;transform:scale\(var\(--page-transition-exit-scale\)\);filter:blur\(var\(--page-transition-blur\)\)/);
  assert.match(css, /@keyframes focusShiftIn\{from\{opacity:0;transform:scale\(var\(--page-transition-enter-scale\)\);filter:blur\(var\(--page-transition-blur\)\)/);
  assert.doesNotMatch(css, /pageFadeOut|pageReveal|page-enter/);
});

test('voiceover music preview uses the shared deterministic random helper', () => {
  const app = readFileSync(new URL('../assets/js/app.js', import.meta.url), 'utf8');
  const data = readFileSync(new URL('../assets/js/data.js', import.meta.url), 'utf8');
  assert.match(app, /\brng\b[\s\S]*?from '\.\/data\.js'/);
  assert.match(data, /export \{[^}]*\brng\b[^}]*\}/);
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
