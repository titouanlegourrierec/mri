/**
 * Typical relaxation times and proton densities at 1.5 T, rounded, from the
 * literature. They vary between studies and between people by tens of per
 * cent: they are here to show orders of magnitude and orderings, not to be
 * quoted. The T1 values of fat, white matter, grey matter and CSF are those
 * of chapter 1's Recovery figure; keep the two in step.
 *
 * `pd` is the proton density relative to CSF (pure water). `colour` names a
 * colour token of global.css, so figures that plot the same tissue agree.
 */
export interface Tissue {
  key: string;
  name: string;
  t1: number; // ms
  t2: number; // ms
  pd: number;
  colour: string;
}

export const TISSUES: Record<string, Tissue> = {
  fat: { key: "fat", name: "Fat", t1: 260, t2: 80, pd: 0.9, colour: "--warm" },
  wm: { key: "wm", name: "White matter", t1: 700, t2: 75, pd: 0.7, colour: "--accent" },
  gm: { key: "gm", name: "Grey matter", t1: 1100, t2: 95, pd: 0.8, colour: "--good" },
  csf: { key: "csf", name: "CSF", t1: 4000, t2: 2000, pd: 1, colour: "--muted" },
  oedema: { key: "oedema", name: "Oedema", t1: 1500, t2: 200, pd: 0.85, colour: "--bad" },
  bone: { key: "bone", name: "Cortical bone", t1: 500, t2: 1, pd: 0.05, colour: "--faint" },
};

/** Spin-echo signal: proton density, T1 recovery over TR, T2 decay over TE. */
export const signal = (t: Tissue, tr: number, te: number) =>
  t.pd * (1 - Math.exp(-tr / t.t1)) * Math.exp(-te / t.t2);

/** What a TR and TE mostly bring out, for typical tissues, in one sentence. */
export const weighting = (tr: number, te: number) => {
  if (tr <= 1000 && te <= 30) return "Short TR, short TE: T1-weighted. Short T1 is bright.";
  if (tr >= 2000 && te >= 70) return "Long TR, long TE: T2-weighted. Long T2 is bright.";
  if (tr >= 2000 && te <= 30)
    return "Long TR, short TE: proton-density weighted, except for fluid, which recovers too slowly.";
  if (tr <= 1000 && te >= 70) return "Short TR and long TE: little signal, and mixed contrast.";
  return "In between: the contrast mixes T1, T2 and proton density.";
};

/** The classic settings, in ms. */
export const PRESETS = [
  { name: "T1-weighted", tr: 500, te: 15 },
  { name: "Proton density", tr: 3000, te: 15 },
  { name: "T2-weighted", tr: 4000, te: 100 },
];
