export function initializeSmoothScroll() {
// Smooth the desktop wheel without a transformed wrapper.
// Touch and keyboard stay native. Lenis honors prefers-reduced-motion.
if (matchMedia('(min-width:721px) and (pointer:fine)').matches && typeof Lenis === 'function') {
  window.__nmLenis = new Lenis({autoRaf:true, lerp:0.12, smoothWheel:true,
    syncTouch:false, respectReducedMotion:true, allowNestedScroll:true,
    stopInertiaOnNavigate:true});
}
}
