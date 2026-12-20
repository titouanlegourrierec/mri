# MRI, explained

An illustrated introduction to magnetic resonance imaging, from the spin of a
proton to the image on the screen, for readers without an MRI physics
background.

**Read it at <https://titouanlegourrierec.github.io/mri/>.**

## Working on it

You need Node.js 22.23 or later (`.nvmrc` pins the version CI uses).

```bash
make dev      # live preview at http://localhost:4321/mri/
make check    # type-check and formatting, as CI runs them
make build    # the static site, in dist/
```

`make help` lists every target.

## Layout

| Path                     | What it holds                                                |
| ------------------------ | ------------------------------------------------------------ |
| `src/content/chapters/`  | the chapters, one MDX file each                              |
| `src/content.config.ts`  | the chapters' front matter: title, order, brief, ...         |
| `src/pages/`             | the home page, the chapter template and the 404 page         |
| `src/layouts/Base.astro` | the page shell: top bar, footer, reading progress            |
| `src/components/`        | interactive figures and blocks, used from the MDX            |
| `src/scripts/animate.ts` | the animation loop and canvas helpers figures share          |
| `src/lib/tissues.ts`     | typical T1, T2 and proton densities, and the signal          |
| `src/styles/global.css`  | the whole look: colour tokens, type, figure controls         |
| `src/fonts/`             | Manrope, the personal site's typeface (SIL OFL 1.1)          |
| `tools/mni_slice.py`     | regenerates the brain slice from the MNI ICBM 2009c template |
| `public/`                | files copied as they are (the favicon)                       |

To add a chapter, create the next file in `src/content/chapters/` with its
`order`, `minutes` and `brief` (the key points shown under its title) in
the front matter. The home page and the previous and next links pick it up
on their own. Equations are written in LaTeX between `$...$` or `$$...$$`
and rendered at build time with KaTeX.

## Publishing

Every push to `main` is checked, built and published to GitHub Pages by
`.github/workflows/deploy.yml`. Pull requests are checked and built, not
published.

Built with [Astro](https://astro.build) and
[KaTeX](https://katex.org), with no client-side framework.
