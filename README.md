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

| Path                   | What it holds                             |
| ---------------------- | ----------------------------------------- |
| `src/content/docs/`    | the pages, one Markdown or MDX file each  |
| `src/components/`      | interactive figures, used from MDX pages  |
| `src/styles/theme.css` | colours and small style adjustments       |
| `src/assets/`          | images processed at build time (the logo) |
| `public/`              | files copied as they are (the favicon)    |
| `astro.config.mjs`     | site settings and the sidebar             |

Pages are grouped by folder (`start/`, `physics/`, `imaging/`); each folder is a
sidebar section, ordered by `sidebar.order` in each page's front matter.
Equations are written in LaTeX between `$...$` or `$$...$$` and rendered at
build time with KaTeX.

## Publishing

Every push to `main` is checked, built and published to GitHub Pages by
`.github/workflows/deploy.yml`. Pull requests are checked and built, not
published.

Built with [Astro](https://astro.build) and
[Starlight](https://starlight.astro.build).
