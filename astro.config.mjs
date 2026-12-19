// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

// Served by GitHub Pages as a project site, under the owner's domain:
// https://titouanlegourrierec.github.io/mri/. Every internal link and asset
// goes through `base`, so the site also works under that path locally.
export default defineConfig({
  site: "https://titouanlegourrierec.github.io",
  base: "/mri",
  trailingSlash: "always",
  markdown: {
    // $...$ and $$...$$ in Markdown, rendered to HTML at build time: no
    // math library runs in the visitor's browser, only KaTeX's stylesheet.
    // Astro's default Markdown processor runs no remark or rehype plugins,
    // hence the unified one. MDX inherits it.
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
  },
  integrations: [mdx(), sitemap()],
});
