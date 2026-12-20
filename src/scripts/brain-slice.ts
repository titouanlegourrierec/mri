/**
 * Paints the brain slice of BrainSlice.astro. Its PNG holds, for every
 * pixel, the fraction of grey matter, white matter, CSF and fat (see
 * tools/mni_slice.py); a figure gives each tissue's signal, from 0 to 1, and
 * the slice is painted as the image a scanner would show: the sum of the
 * tissues' signals weighted by their fractions, plus a faint grain of noise.
 */

/** Each tissue's signal, 0 to 1. Without `oedema`, the patch of oedema in
    the maps is painted as the white matter it sits in. */
export type Signals = { gm: number; wm: number; csf: number; fat: number; oedema?: number };

type Maps = { width: number; height: number; tissue: Uint8ClampedArray; fat: Uint8ClampedArray };

const cache = new Map<string, Promise<Maps>>();

function load(src: string): Promise<Maps> {
  if (!cache.has(src)) {
    cache.set(
      src,
      fetch(src)
        .then((r) => r.blob())
        .then((b) =>
          createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" }),
        )
        .then((bmp) => {
          const c = document.createElement("canvas");
          c.width = bmp.width;
          c.height = bmp.height;
          const ctx = c.getContext("2d", { willReadFrequently: true })!;
          ctx.drawImage(bmp, 0, 0);
          const h = bmp.height / 2;
          return {
            width: bmp.width,
            height: h,
            tissue: ctx.getImageData(0, 0, bmp.width, h).data,
            fat: ctx.getImageData(0, h, bmp.width, h).data,
          };
        }),
    );
  }
  return cache.get(src)!;
}

/** Returns paint(signals), which draws the slice into `root`'s canvas once
    its maps have loaded, and again on every later call. */
export function slicePainter(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  let last: Signals | null = null;
  let draw: ((s: Signals) => void) | null = null;

  load(root.dataset.src!).then((maps) => {
    canvas.width = maps.width;
    canvas.height = maps.height;
    const ctx = canvas.getContext("2d")!;
    const out = ctx.createImageData(maps.width, maps.height);
    // A fixed grain, so the image does not shimmer as the signals change.
    const grain = new Float32Array(maps.width * maps.height);
    let seed = 7;
    for (let i = 0; i < grain.length; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      grain[i] = (seed / 0x7fffffff - 0.5) * 7;
    }
    draw = (s) => {
      const { tissue, fat } = maps;
      const oedema = s.oedema ?? s.wm;
      for (let i = 0, p = 0; i < grain.length; i++, p += 4) {
        const oed = fat[p + 1];
        const v =
          (tissue[p] * s.gm +
            (tissue[p + 1] - oed) * s.wm +
            oed * oedema +
            tissue[p + 2] * s.csf +
            fat[p] * s.fat) /
          255;
        const g = 10 + 238 * Math.min(1, v) + grain[i];
        out.data[p] = out.data[p + 1] = out.data[p + 2] = g;
        out.data[p + 3] = 255;
      }
      ctx.putImageData(out, 0, 0);
    };
    if (last) draw(last);
  });

  return (s: Signals) => {
    last = s;
    draw?.(s);
  };
}
