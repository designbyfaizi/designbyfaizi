# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Overview

Personal portfolio site for designbyfaizi.com: Nuxt 4, Vue 3, Tailwind CSS v4, shadcn-vue (reka-ui), `motion-v`, and `@nuxt/content`, running on Bun. `README.md` is a GitHub profile card, not project documentation.

## Commands

```bash
bun install          # also runs `nuxt prepare` through postinstall
bun run dev          # dev server
bun run build        # nuxt build, then copies .output/public to dist/ (scripts/make-dist.mjs)
bun run start        # serve the production build (.output/server/index.mjs)
```

There is no test runner, linter, or formatter, and `vue-tsc` is not installed. `bun run build` is the only automated check: it validates the content schemas and prerenders every linked page.

Always run Nuxt through `bun --bun` (the package scripts already do). `content.experimental.sqliteConnector` is `"bun"` and the Nitro preset is `bun`, so running under Node breaks the content database.

## Architecture

### Content

All copy and portfolio data live in `content/` as YAML and Markdown, queried with `queryCollection`. Nothing about a project, skill, or artwork belongs in a component.

A content schema is defined twice and the two must stay in sync:

- `content.config.ts`: the zod schemas used at build time.
- `public/admin/config.yml`: the Sveltia CMS forms served at `/admin`. Each save there commits to `main` (`content: ...` messages) and triggers a rebuild, so expect those commits on `main`. `public/admin/sveltia-cms.js` and `public/admin/chunks/` are vendored; don't edit them.

Adding a field to `content/site.yml` touches both of those files plus the page that reads it. Blog posts rely on `rawbody` in the schema for reading time, and only posts with `published: true` are shown. Images in posts render through `app/components/content/ProseImg.vue` (lazy, responsive WebP); give each one its pixel size, `![alt](/uploads/blog/x.webp){width="1600" height="900"}`, so the page doesn't shift while it loads. `ProseImg` draws the border, so an image file must not have its own frame: the squircle would cut through it. Post images live in `public/uploads/blog/`. Tables render through `ProseTable.vue`, which lets a wide table scroll inside its own box on phones.

Work lives in two collections, `content/projects/` (client work) and `content/creations/` (own things). Both are Markdown with the same frontmatter and share the `/projects/<file name>` pages (`app/pages/projects/[slug].vue`), so a file name can only be used once across the two folders. `/projects` lists both through `WorkSpread.vue`, and `/creations` redirects to `/projects#creations`. `description` is the short card text; the story goes in the body, and `highlights` and `gallery` are optional (a section without content isn't shown). Only `creation` has `github_url`, for public repositories. `emblem` is the logo sign behind the headline (`ProjectSign.vue`: `neon`, `picture` or `print`), and its `logo` is a single-colour SVG used as a mask. Covers are 2880x1800 in `public/uploads/projects/`. The list composables select only what a card needs: a new field a card uses goes in `useContentLists.ts` too.

`nuxt.config.ts` reads `content/skills/*.yml` at config time and bundles the icons named there. A skill icon from a set outside `iconSets` still works but loads from Iconify at runtime.

The plate behind a project cover or artwork uses the picture's own accent colour. `modules/image-accent.ts` works it out when the content is built and fills in `accent`, which is in `content.config.ts` but deliberately not in the CMS. Use it through `plateColor()` (`app/utils/plateColor.ts`), which gives black and white pictures a neutral grey. Parsed content is cached in `.data`, so locally, a picture replaced under the same file name keeps its old colour until its content file changes.

### Data loading

Pages are prerendered (`crawlLinks: true`) and the browser should never query the content database. Follow the existing pattern when loading content:

- Site-wide text: `useSite()`. It is filled once on the server by `app/plugins/site.ts`.
- Collections: `useAsyncData` with `getCachedData: fromPayload` (`app/composables/useSite.ts`), wrapped in a composable in `useContentLists.ts` or `useSkills.ts` when more than one page uses it.

Omitting `getCachedData: fromPayload` makes client-side navigation hit the content database in the browser.

A new page must be linked from somewhere to be prerendered. Add it to the hardcoded path list in `server/routes/sitemap.xml.ts`, and to `app/utils/navLinks.ts` if it belongs in the navigation.

### Server

`server/` handles what can't be prerendered. `/api` is excluded from prerendering.

- `api/contact.post.ts`: emails the contact form through nodemailer. `shared/contact.ts` holds the zod schema used by both the form and the server (import as `#shared/contact`). Rate limiting is in-memory, per IP.
- `routes/sitemap.xml.ts`, `routes/feed.xml.ts`: generated from content and prerendered.
- `api/auth/`: "Sign in with GitHub" for the CMS at `/admin`. `index.get.ts` sends the popup to GitHub, and `callback.get.ts` swaps the code for a token and passes it back to the CMS window. `backend.base_url` in `public/admin/config.yml` points here; without it Sveltia uses Netlify's sign-in, which fails off Netlify.

`/art` is entirely content-driven: artwork is managed in the CMS and stored in `content/art/`. The optional `link` field is the Instagram post, shown as a "View on Instagram" link in the lightbox. `ArtLightbox.vue` (Art page and home strip) grows the whole card out of its thumbnail, found by `data-thumb`: it starts cropped to the picture and the crop opens to uncover the text, with a single Motion spring that also runs the close. There is no Instagram API integration.

### Components

- `app/components/` auto-imports without a path prefix.
- `app/components/ui/` is shadcn-vue, registered by the `shadcn-nuxt` module rather than Nuxt's component scan (hence the `ui/**` ignore in `nuxt.config.ts`).
- Home page sections below the hero use lazy hydration (`<LazyX :hydrate-on-visible="ahead">` in `app/pages/index.vue`), so the page isn't hydrated in one long task on load. Give new below-the-fold sections the same treatment.
- Deliberately disabled: `app/pages/about.vue` (the About page was removed; it's in Nuxt's `ignore`), and `SpotlightCard.vue` and `ThemePicker.vue` (excluded from auto-import).

### Design system

The site is styled as a two-ink print job: rose is the design plate, black is the code plate, on paper. Components, motion, and comments all use this print vocabulary (plates, registration, overprint, halftone, slug lines, sheets).

- Tokens and utility classes are in `app/assets/css/main.css`. Cards, pictures, buttons and tags have squircle corners, never round ones: use `squircle`, `squircle-sm` (buttons) or `squircle-xs` (tags, small buttons) instead of `rounded-*`. A border thicker than 1px also needs `[--line:<width>]`, which keeps it even around the corner. Bordered pictures use `framed` for the colour. Only Chromium draws `corner-shape`, and other browsers fall back to square corners. `--radius` stays `0`. Bordered grids are separate cards with a gap, not cells sharing lines. Use `.sheet` for section margins, `.slug` for small mono labels, `.display` and `.mega` for headline type. Use the token colors (`primary`, `rose-ink`, `foreground`, ...) so light and dark both work.
- Fonts come from Fontsource: Bricolage Grotesque (sans/display), Newsreader (serif), JetBrains Mono, Noto Nastaliq Urdu.
- Each font stack in `main.css` has size-matched fallback faces (`... Fallback`), so text doesn't move when the fonts swap in. Their `size-adjust` and `*-override` values come from the font files' metrics (the method `@nuxt/fonts` uses), so recalculate them if a font changes. `app/app.vue` preloads only Bricolage: preloading the other fonts as well measured slower.
- Use the spring and easing presets in `app/lib/motion.ts` rather than new values.
- Size in-flow sections with `svh`, not `dvh`: `dvh` changes whenever a mobile browser's toolbar shows or hides, shifting the page while scrolling. `dvh` is only for fixed overlays (the mobile menu, the art lightbox).
- Animations must respect `prefers-reduced-motion` and leave the page complete without JavaScript. Any element that starts hidden for an entrance animation needs the `data-enter` attribute, which the `<noscript>` style in `app/app.vue` uses to reveal it. For scroll-in effects use the `v-reveal` directive (`app/plugins/reveal.ts`; its value is a delay).
- Page changes run through `InkWipe` in `app/app.vue`, and the theme switch is a view transition in `useThemeSwitch`. `public/theme-loader.js` sets the theme class before paint and shares the `vueuse-color-scheme` localStorage key with `useThemeSwitch`.
- There are two themes, Paper and Ink. Ink (dark) is the default and the OS preference is ignored; only a saved `light` gives Paper. Prerendered HTML can't know the visitor's theme, so style anything theme-dependent with `dark:` variants rather than binding classes to `useThemeSwitch().current`, which hydrates stale.

## Deployment

`Dockerfile` builds a Bun image deployed on Dokploy, listening on port 3000. Nuxt Content writes its SQLite database under `/app/.data` at runtime, so the image creates that folder.

Runtime environment variables: `NUXT_SMTP_USER`, `NUXT_SMTP_PASSWORD`, `NUXT_SMTP_TO` (optional, defaults to the user). Without SMTP credentials the contact endpoint returns 503. `NUXT_GITHUB_CLIENT_ID` and `NUXT_GITHUB_CLIENT_SECRET` come from a GitHub OAuth app whose callback URL is `https://designbyfaizi.com/api/auth/callback`; without them CMS sign-in shows an error.

## Stale references

- Comments in `nuxt.config.ts` point to `EDITING.md`, which is not in the repository.
- `components.json` lists `app/assets/styles/main.css`; the real stylesheet is `app/assets/css/main.css`. Correct this before relying on the shadcn-vue CLI to touch CSS.
