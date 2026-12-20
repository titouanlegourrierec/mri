/**
 * Runs `frame(dt)` on every animation frame while `el` is on screen, with
 * dt the seconds since the previous frame (0 on the first, never negative).
 * With reduced motion it never runs: draw a still frame yourself.
 * Returns true if the loop is live.
 */
export function animate(el: Element, frame: (dt: number) => void): boolean {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    const dt = last ? Math.max(0, Math.min(0.1, (now - last) / 1000)) : 0;
    last = now;
    frame(dt);
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(raf);
    last = 0;
    if (entry.isIntersecting) raf = requestAnimationFrame(tick);
  }).observe(el);
  return true;
}

/** A CSS custom property of `el`, such as a colour token from global.css. */
export const token = (el: Element, name: string) =>
  getComputedStyle(el).getPropertyValue(name).trim();

/** Sizes a canvas to its displayed width times the pixel ratio, keeping
    its aspect ratio (height / width, or a function of the width); returns
    the 2D context scaled to CSS pixels. Resizing clears the canvas, so
    `onResize` should redraw it. */
export function fitCanvas(
  canvas: HTMLCanvasElement,
  aspect: number | ((width: number) => number),
  onResize?: () => void,
) {
  const ratio = (w: number) => (typeof aspect === "number" ? aspect : aspect(w));
  const ctx = canvas.getContext("2d")!;
  const resize = (notify: unknown = true) => {
    const w = canvas.clientWidth;
    const dpr = devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(w * ratio(w) * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (notify) onResize?.();
  };
  new ResizeObserver(resize).observe(canvas);
  resize(false);
  // Canvas text does not wait for web fonts: draw again once Manrope is in,
  // or a still frame keeps the fallback face.
  document.fonts?.ready.then(() => onResize?.());
  return {
    ctx,
    width: () => canvas.clientWidth,
    height: () => canvas.clientWidth * ratio(canvas.clientWidth),
  };
}
