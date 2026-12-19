// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

const repo = "https://github.com/titouanlegourrierec/mri";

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
    // hence the unified one.
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
  },
  integrations: [
    starlight({
      title: "MRI, explained",
      description:
        "An illustrated introduction to magnetic resonance imaging, from spins to images.",
      logo: { src: "./src/assets/logo.svg", replacesTitle: false },
      favicon: "/favicon.svg",
      social: [{ icon: "github", label: "GitHub", href: repo }],
      editLink: { baseUrl: `${repo}/edit/main/` },
      lastUpdated: true,
      customCss: ["katex/dist/katex.min.css", "./src/styles/theme.css"],
      sidebar: [
        { label: "Introduction", slug: "start/introduction" },
        // One page per chapter in src/content/docs/chapters/, in the order
        // of each page's sidebar.order.
        { label: "Chapters", items: [{ autogenerate: { directory: "chapters" } }] },
      ],
    }),
  ],
});
