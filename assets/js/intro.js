// First-visit welcome. Set window.NM_WELCOME_ENABLED = false in index.html to
// disable this experiment without removing the rest of the site.
export const WELCOME_KEY = 'newsmotion.welcome.v1';

// Measure the real header wordmark so the flying logo can occupy its exact
// on-screen position and size when the curtain clears it.
export function headerFlightGeometry(source, header) {
  // The wordmark's font weight and letter spacing also interpolate into the
  // header styles, so matching cap height gives the exact final type size.
  const scale = header.height / source.height;
  return {
    dx: header.left - source.left,
    dy: header.top - source.top,
    scale,
  };
}

// A visit is remembered only in this browser/origin. No account, server or
// cross-device identity exists in this static prototype. If storage is blocked,
// skip the intro rather than showing it on every reload.
export function shouldShowWelcome({route, reducedMotion = false, storage, enabled = true} = {}) {
  if (!enabled || route !== 'home' || reducedMotion || !storage) return false;
  try {
    if (storage.getItem(WELCOME_KEY) === '1') return false;
    storage.setItem(WELCOME_KEY, '1');
    return true;
  } catch {
    return false;
  }
}

export function startWelcomeIntro({route, language, wordmark, root}) {
  const html = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let storage;
  try { storage = window.localStorage; } catch { /* Storage can be disabled. */ }
  if (!shouldShowWelcome({route, reducedMotion: motion.matches, storage,
                          enabled: window.NM_WELCOME_ENABLED !== false})) {
    html.classList.remove('welcome-pending');
    return false;
  }

  const norwegian = language === 'nb';
  const panel = document.createElement('div');
  panel.className = 'welcome-intro';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('tabindex', '-1');
  panel.setAttribute('aria-label', norwegian ? 'Velkommen til NewsMotion' : 'Welcome to NewsMotion');
  panel.innerHTML = `<div class="welcome-center">
    <p class="welcome-label">${norwegian ? 'Velkommen til' : 'Welcome to'}</p>
    <div class="welcome-brand">${wordmark()}</div>
  </div><button class="welcome-skip" type="button">${norwegian ? 'Hopp over' : 'Skip intro'}<span aria-hidden="true">↗</span></button>`;
  document.body.appendChild(panel);
  root.inert = true;
  html.classList.add('welcome-active');
  html.classList.remove('welcome-pending');
  window.__nmLenis?.stop();

  let holdTimer, finishTimer, flightFrame, flight;
  const skip = panel.querySelector('.welcome-skip');
  const finish = () => {
    clearTimeout(holdTimer);
    clearTimeout(finishTimer);
    if (flightFrame) cancelAnimationFrame(flightFrame);
    flight?.remove();
    panel.removeEventListener('transitionend', onTransitionEnd);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('hashchange', onRouteChange);
    motion.removeEventListener?.('change', onMotionChange);
    panel.remove();
    root.inert = false;
    html.classList.remove('welcome-active', 'welcome-pending');
    window.__nmLenis?.start();
  };
  const open = () => {
    if (!panel.isConnected) return;
    const source = panel.querySelector('.welcome-brand .wm');
    const headerLogo = root.querySelector('.lp-nav .brand .wm');
    if (source && headerLogo) {
      const start = source.getBoundingClientRect();
      const end = headerLogo.getBoundingClientRect();
      if (start.width && end.width) {
        const path = headerFlightGeometry(start, end);
        flight = document.createElement('div');
        flight.className = 'welcome-flight';
        flight.setAttribute('aria-hidden', 'true');
        flight.innerHTML = wordmark();
        flight.style.left = `${start.left}px`;
        flight.style.top = `${start.top}px`;
        flight.style.width = `${start.width}px`;
        flight.style.height = `${start.height}px`;
        flight.style.fontSize = getComputedStyle(source).fontSize;
        flight.style.setProperty('--flight-x', `${path.dx}px`);
        flight.style.setProperty('--flight-y', `${path.dy}px`);
        flight.style.setProperty('--flight-scale', path.scale);
        document.body.appendChild(flight);
        // Establish the starting frame before applying the flight class.
        void flight.getBoundingClientRect();
        panel.querySelector('.welcome-brand').style.visibility = 'hidden';
        flightFrame = requestAnimationFrame(() => {
          if (!panel.isConnected) return;
          flight.classList.add('is-flying');
          panel.classList.add('is-opening');
        });
      }
    }
    if (!flight) panel.classList.add('is-opening');
    // A hidden tab or interrupted transition must never trap the visitor.
    finishTimer = setTimeout(finish, 1150);
  };
  const onTransitionEnd = event => {
    if (event.target === panel && event.propertyName === 'transform') finish();
  };
  const onKeyDown = event => { if (event.key === 'Escape') finish(); };
  const onVisibility = () => { if (document.hidden) finish(); };
  const onRouteChange = () => { if (location.hash && location.hash !== '#home') finish(); };
  const onMotionChange = () => { if (motion.matches) finish(); };
  skip.addEventListener('click', finish, {once: true});
  panel.addEventListener('transitionend', onTransitionEnd);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('hashchange', onRouteChange);
  motion.addEventListener?.('change', onMotionChange);
  panel.focus({preventScroll: true});
  holdTimer = setTimeout(open, 1700);
  return true;
}
