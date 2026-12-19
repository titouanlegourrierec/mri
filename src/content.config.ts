import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One MDX file per chapter. The file name is the URL: chapters/<name>/.
const chapters = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./src/content/chapters" }),
  schema: z.object({
    title: z.string(),
    /** One sentence, for the home page and search engines. */
    description: z.string(),
    /** The chapter's number, which also sets the order. */
    order: z.number().int().positive(),
    /** The chapter in brief: 3 to 5 short sentences, shown under the title
        and on the home page's card. */
    brief: z.array(z.string()).min(3).max(5),
    /** Reading time in minutes, shown next to the number. */
    minutes: z.number().int().positive(),
  }),
});

export const collections = { chapters };
