# CLAUDE.md

Guidance for Claude Code in this repository. `README.md` has the overview;
this file has what is easy to get wrong.

## What this is

A static explainer of MRI, built with Astro and Starlight, published by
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
  `.mdx` pages. Follow `Precession.astro`: a `<figure>` with a caption, a
  script that only touches its own element, colours from Starlight's CSS
  variables (so light and dark themes both work), and a still frame under
  `prefers-reduced-motion`.
- Equations are KaTeX, rendered at build time. Do not add a client-side math
  library.
- A chapter is one page in `src/content/docs/chapters/`, numbered in its
  `sidebar.label` and ordered by `sidebar.order`, and listed on the home
  page. Chapter 1 sets the pattern: a short overview, sections, then "Key
  points", "Check your understanding" (questions as bold numbers, each
  answer in a `<details>`, not inside a Markdown list, which Prettier
  breaks in MDX) and "Further reading".
- Chapters may follow a textbook's outline, but the prose and figures are
  original: never copy a book's text, tables or figures. Credit the source
  under "Further reading".
- The look is deliberately plain (`src/styles/theme.css`): one accent colour,
  hairlines rather than fills or shadows. Figures are framed by a hairline
  box, like the others.
- Unfinished content is marked `TODO`.
