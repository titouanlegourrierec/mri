// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

/**
 * Wraps every table in a `div.table-wrap`, which scrolls sideways when the
 * table is wider than a phone's screen (see global.css). A table cannot
 * scroll itself without losing its full width.
 * @param {any} node
 */
const wrapTables = (node) => {
  if (!node.children) return;
  node.children = node.children.map((/** @type {any} */ child) => {
    wrapTables(child);
    return child.type === "element" && child.tagName === "table"
      ? {
          type: "element",
          tagName: "div",
          properties: { className: ["table-wrap"] },
          children: [child],
        }
      : child;
  });
};
const rehypeWrapTables = () => wrapTables;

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
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, rehypeWrapTables],
    }),
  },
  integrations: [mdx(), sitemap()],
});
