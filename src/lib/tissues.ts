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
