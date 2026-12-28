export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Safari on the iPhone shows no picture of a film that stands still, unless
// the address names a start time.
export const getFilmSrc = (src) =>
  prefersReducedMotion() ? `${src}#t=0.001` : src;
