# CLAUDE.md

Guidance for Claude Code in this repository. `README.md` has the overview;
this file has what is easy to get wrong.

## What this is

A static, interactive explainer of MRI, built with plain Astro and MDX (no
docs framework, on purpose: the owner found Starlight's look dated), published by
GitHub Pages at `https://titouanlegourrierec.github.io/mri/`, a project site
under the owner's personal site (`titouanlegourrierec/titouanlegourrierec.github.io`).

## Rules

- Everything committed is in English, comments included.
- The site lives under `/mri/`: `base` in `astro.config.mjs`. Never write
  root-relative links such as `/chapters/basic-principles/`; use relative
  links between pages (`../basic-principles/`), which work under the base. `trailingSlash` is
  `always`, so links end in `/`.
- Run `make check` and `make build` before committing; CI runs the same.
- Interactive figures are Astro components in `src/components/`, used from
  the MDX. Follow `Precession.astro`: a `<figure class="fig">` with a
  caption, a script that only touches its own element, colours from the
  tokens of `src/styles/global.css` (never raw colours, so the dark scheme
  works), the loop from `src/scripts/animate.ts` (paused off screen) and a
  still frame under `prefers-reduced-motion`. Add a figure only where moving
  something teaches more than a picture would.
- Equations are KaTeX, rendered at build time. Do not add a client-side math
  library.
- Tissue values (T1, T2, proton density) come from `src/lib/tissues.ts`,
  with the spin-echo signal and the classic TR / TE presets, so that every
  chapter and figure agrees. Chapter 1's `Recovery.astro` keeps its own
  copy of the T1 values because it also has 3 T ones: change both together.
- A chapter is one MDX file in `src/content/chapters/`; its front matter
  is checked by `src/content.config.ts`. Its `brief` is what a reader must
  remember, shown first: keep it to 3 to 5 short sentences.
- Chapter 1 sets the pattern, so a reader sees what matters without reading
  everything: under each `##` heading, a `<Takeaway>` with the one sentence
  to remember; short prose; a figure where one helps; specifics (tables,
  side topics) folded in `<Deeper title="...">`; and at the end, one
  `<Quiz>` per question (its options are plain text: no maths in them).
- Chapters may follow a textbook's outline, but the prose and figures are
  original: never copy a book's text, tables or figures. Credit the source
  under "Further reading".
- The look is minimal and modern: one reading column, one accent, no
  sidebar. Light and dark follow the visitor's setting.
- It follows the author's personal site (titouanlegourrierec.github.io), so
  the two read as one person's work: Manrope (self-hosted in `src/fonts/`,
  the same files), blue-grey text, `#0277bd` with a sky-blue `#29b6f6` for
  underlines, a floating frosted pill as top bar from 1024px, section titles
  underlined in sky blue, white cards with squircle corners (`.squircle`,
  inside `@supports (corner-shape: squircle)`), tinted buttons, and an
  author card in the footer (`public/author.webp`, the personal site's
  photo). Change them together with the personal site.
- The brain slice (`BrainSlice.astro`, used by chapter 1's T1 figure) is
  painted from `src/assets/brain-slice.png`, a map of each tissue's
  fraction per pixel, by `src/scripts/brain-slice.ts`, so it shows any
  timing. `tools/mni_slice.py` generates the PNG and `src/lib/brain-slice.ts`
  (its size and the label anchors) from the MNI ICBM 2009c template, which
  stays out of this repository: its header says where to get it. The
  template's licence asks for its copyright notice wherever it is used:
  keep it in the script's header and in every caption that shows the slice.
  The PNG also holds a patch of oedema, which is not in the template: the
  script adds it in the frontal white matter for chapter 5's figure, and
  every other figure paints it as white matter. Say so in any caption that
  shows it.
  Never edit the generated files by hand.
- Canvas text does not inherit CSS fonts: name Manrope in every `ctx.font`.
  `fitCanvas` redraws once the font has loaded.
- The personal site's emoji images are not used here: their permission
  covers that site only.
- Unfinished content is marked `TODO`.
