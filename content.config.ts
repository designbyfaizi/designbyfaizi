import { defineCollection, defineContentConfig } from "@nuxt/content";
import { z } from "zod";

const pageIntro = z.object({ heading: z.string(), intro: z.string() });

const date = z.coerce.date();

// Worked out from the picture by modules/image-accent.ts, so it is not a CMS field.
const accent = z.string().optional();

const work = z.object({
  title: z.string(),
  type: z.string(),
  description: z.string(),
  image: z.string(),
  cover: z.string().optional(),
  accent,
  role: z.string().optional(),
  tags: z.array(z.string()),
  date,
  emblem: z
    .object({
      logo: z.string(),
      style: z.enum(["neon", "picture", "print"]),
      picture: z.string().optional(),
      color: z.string().optional(),
    })
    .optional(),
  highlights: z.array(z.object({ title: z.string(), text: z.string() })).optional(),
  gallery: z.array(z.object({ image: z.string(), caption: z.string() })).optional(),
});

export default defineContentConfig({
  collections: {
    site: defineCollection({
      type: "data",
      source: "site.yml",
      schema: z.object({
        title: z.string(),
        description: z.string(),
        name: z.string(),
        nickname: z.string(),
        bio: z.string(),
        email: z.string().email(),
        location: z.string(),
        timezone: z.string(),
        footer: z.string(),
        socials: z.array(z.object({ label: z.string(), url: z.string() })),
        hero: z.object({
          greeting: z.string(),
          statement: z.string(),
          avatar: z.string(),
          avatar_alt: z.string(),
          button_text: z.string(),
          available: z.boolean(),
          availability_text: z.string(),
        }),
        marquee: z.array(z.string()),
        intro: z.object({
          title: z.string(),
          statement: z.string(),
          note: z.string(),
          photo: z.string(),
          photo_alt: z.string(),
          button_text: z.string(),
        }),
        process: z.object({
          title: z.string(),
          steps: z.array(z.object({ title: z.string(), text: z.string() })),
        }),
        terminal: z.object({
          title: z.string(),
          note: z.string(),
          os: z.string(),
          kernel: z.string(),
          wm: z.string(),
          shell: z.string(),
          uptime: z.string(),
          cpu: z.string(),
          motto: z.string(),
        }),
        sections: z.object({
          work: z.string(),
          skills: z.string(),
          clients: z.string(),
          art: z.string(),
          art_note: z.string(),
          journal: z.string(),
        }),
        closing: z.object({
          title: z.string(),
          text: z.string(),
          button_text: z.string(),
        }),
        projects: pageIntro.extend({ client_heading: z.string(), client_intro: z.string() }),
        creations: pageIntro,
        skills: pageIntro,
        blog: pageIntro,
        art: pageIntro,
        contact: pageIntro,
      }),
    }),
    client: defineCollection({
      type: "data",
      source: "clients/*.yml",
      schema: z.object({
        name: z.string(),
        logo: z.string(),
        url: z.string().optional(),
        order: z.number(),
      }),
    }),
    // Client work and my own things share one set of pages, /projects/<file name>,
    // so a file name can only be used once across the two folders.
    project: defineCollection({
      type: "page",
      source: { include: "projects/*.md", prefix: "/projects" },
      schema: work.extend({ url: z.string().url(), client: z.string().optional() }),
    }),
    creation: defineCollection({
      type: "page",
      source: { include: "creations/*.md", prefix: "/projects" },
      schema: work.extend({ url: z.string().url().optional(), github_url: z.string().url().optional() }),
    }),
    skill: defineCollection({
      type: "data",
      source: "skills/*.yml",
      schema: z.object({
        name: z.string(),
        order: z.number(),
        skills: z.array(z.object({ name: z.string(), icon: z.string() })),
      }),
    }),
    art: defineCollection({
      type: "data",
      source: "art/*.yml",
      schema: z.object({
        title: z.string(),
        series: z.string(),
        description: z.string(),
        image: z.string(),
        accent,
        link: z.string().url().optional(),
        order: z.number(),
      }),
    }),
    blog: defineCollection({
      type: "page",
      source: "blog/*.md",
      schema: z.object({
        title: z.string(),
        description: z.string(),
        featured_image: z.string().optional(),
        tags: z.array(z.string()).optional(),
        published: z.boolean().default(false),
        created_at: date,
        updated_at: date.optional(),
        rawbody: z.string(),
      }),
    }),
  },
});
