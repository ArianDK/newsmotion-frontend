// Hide as soon as downward scrolling begins, with a tiny top-edge dead zone
// to avoid flicker from subpixel wheel motion. Reverse direction to reveal.
export function nextNavState(state, {y}) {
  const delta = y - state.y;
  const travel = delta * state.travel < 0
    ? delta
    : Math.max(-48, Math.min(48, state.travel + delta));
  if (y <= 4) return {y, travel:0, hidden:false};
  return {y, travel, hidden:travel > 4 ? true : travel < -8 ? false : state.hidden};
}

export function initializeSmoothScroll() {
// Smooth the desktop wheel without a transformed wrapper.
// Touch and keyboard stay native. Lenis honors prefers-reduced-motion.
if (matchMedia('(min-width:721px) and (pointer:fine)').matches && typeof Lenis === 'function') {
  window.__nmLenis = new Lenis({autoRaf:true, lerp:0.12, smoothWheel:true,
    syncTouch:false, respectReducedMotion:true, allowNestedScroll:true,
    stopInertiaOnNavigate:true});
}
}
