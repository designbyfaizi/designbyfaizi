<template>
  <main>
    <article>
      <header class="sheet overflow-hidden pt-24 pb-12 md:pt-28 md:pb-16">
        <CropMarks below-header />
        <ProjectSign
          v-if="project!.emblem"
          :emblem="project!.emblem"
          class="sign absolute top-20 -right-[14vw] h-[58vw] w-[80vw] md:top-24 md:right-[4vw] md:h-[min(27vw,58%)] md:w-[44vw]"
        />
        <div class="slug relative flex flex-wrap items-center gap-x-5 gap-y-1">
          <NuxtLink to="/projects" class="hover:text-rose-ink">
            <Icon name="lucide:arrow-left" class="mr-1 inline size-3.5" />Work
          </NuxtLink>
          <span class="text-rose-ink">No. {{ String(position + 1).padStart(2, "0") }}</span>
          <span>{{ project!.type }}</span>
        </div>
        <RiseText :text="project!.title" as="h1" :class="['display relative mt-8', titleSize, project!.emblem && 'md:max-w-[62vw]']" />
        <div class="relative mt-8 grid items-end gap-8 md:mt-10 md:grid-cols-12">
          <p class="font-serif text-2xl leading-snug text-pretty md:col-span-7 md:text-4xl">{{ project!.description }}</p>
          <div v-if="project!.url || source" class="flex flex-wrap gap-4 md:col-span-5 md:justify-end">
            <Button v-if="project!.url" as="a" :href="project!.url" target="_blank" rel="noopener noreferrer" variant="rose">
              Visit live site
              <Icon name="ic:outline-arrow-outward" class="size-4" />
            </Button>
            <Button v-if="source" as="a" :href="source" target="_blank" rel="noopener noreferrer" variant="outline">
              Source on GitHub
              <Icon name="ic:outline-arrow-outward" class="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <div class="sheet">
        <WorkFrame :work="project!" :alt="`${project!.title}, shown on screen`" :width="1800" eager />
      </div>

      <dl class="sheet mt-16 grid gap-y-8 md:mt-24 md:grid-cols-12 md:gap-x-8">
        <div v-for="fact in facts" :key="fact.name" class="border-t border-foreground pt-3 md:col-span-3">
          <dt class="slug text-rose-ink">{{ fact.name }}</dt>
          <dd class="mt-3 font-serif text-xl leading-snug">{{ fact.value }}</dd>
        </div>
        <div :class="['border-t border-foreground pt-3', facts.length > 2 ? 'md:col-span-3' : 'md:col-span-6']">
          <dt class="slug text-rose-ink">Built with</dt>
          <dd class="mt-3"><TagList :tags="project!.tags" /></dd>
        </div>
      </dl>

      <section v-if="project!.highlights?.length" class="sheet pt-20 md:pt-32">
        <SheetLabel :number="sheetOf('highlights')" title="What it does" />
        <ul class="mt-10 grid gap-3 sm:grid-cols-2 md:mt-14" :class="project!.highlights.length % 3 === 0 && 'lg:grid-cols-3'">
          <li
            v-for="(highlight, index) in project!.highlights"
            :key="highlight.title"
            v-reveal="(index % 3) * 0.05"
            class="squircle border p-6 md:p-8 md:pb-12"
          >
            <span class="slug text-rose-ink">{{ String(index + 1).padStart(2, "0") }}</span>
            <h3 class="display mt-6 text-3xl md:mt-12 md:text-4xl">{{ highlight.title }}</h3>
            <p class="mt-3 font-serif text-xl leading-snug text-pretty">{{ highlight.text }}</p>
          </li>
        </ul>
      </section>

      <section v-if="hasStory" class="sheet pt-20 md:pt-32">
        <SheetLabel :number="sheetOf('story')" title="The full story" />
        <div class="mt-10 grid md:mt-14 md:grid-cols-12">
          <ContentRenderer :value="project!" class="prose min-w-0 max-w-none dark:prose-invert md:col-span-8 md:col-start-5" />
        </div>
      </section>

      <section v-if="project!.gallery?.length" class="sheet pt-20 md:pt-32">
        <SheetLabel :number="sheetOf('gallery')" title="Proofs" />
        <ul class="mt-10 grid gap-x-8 gap-y-10 md:mt-14 md:grid-cols-2">
          <li
            v-for="(picture, index) in project!.gallery"
            :key="picture.image"
            v-reveal
            :class="index === 0 && project!.gallery.length % 2 === 1 && 'md:col-span-2'"
          >
            <figure>
              <NuxtImg
                format="webp"
                :src="picture.image"
                :alt="picture.caption"
                :width="index === 0 ? 1800 : 1100"
                loading="lazy"
                class="squircle block h-auto w-full border framed [aspect-ratio:auto_8/5]"
              />
              <figcaption class="slug mt-3 flex gap-3">
                <span class="text-rose-ink">{{ index + 1 }}A</span>{{ picture.caption }}
              </figcaption>
            </figure>
          </li>
        </ul>
      </section>
    </article>

    <nav v-if="next && next.path !== path" class="mt-20 border-t md:mt-32" aria-label="Next project">
      <NuxtLink :to="next.path" class="group sheet grid items-center gap-8 py-12 md:grid-cols-12 md:py-16">
        <div class="md:col-span-8">
          <p class="slug text-muted-foreground">Next project</p>
          <p class="display mt-4 text-[11vw] [overflow-wrap:anywhere] transition-transform duration-300 group-hover:translate-x-3 group-hover:text-rose-ink md:text-[6vw]">
            {{ next.title }}
          </p>
        </div>
        <WorkFrame :work="next" alt="" :width="700" class="hidden md:col-span-4 md:block" />
      </NuxtLink>
    </nav>
    <ClosingCall />
  </main>
</template>

<script setup lang="ts">
const route = useRoute();
const site = useSite();
const slug = route.params.slug as string;
const path = `/projects/${slug}`;

const { data: project } = await useAsyncData(
  `work-${slug}`,
  async () =>
    (await queryCollection("project").path(path).first()) ?? (await queryCollection("creation").path(path).first()),
  { getCachedData: fromPayload },
);

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: "Project not found" });
}

const { data: projects } = await useProjects();
const { data: creations } = await useCreations();
const all = computed(() => [...(projects.value ?? []), ...(creations.value ?? [])]);
const position = computed(() => all.value.findIndex((item) => item.path === path));
const next = computed(() => all.value[(position.value + 1) % all.value.length]);

const source = "github_url" in project.value ? project.value.github_url : undefined;
const client = "client" in project.value ? project.value.client : undefined;
const facts = [
  { name: "Client", value: client },
  { name: "My part", value: project.value.role },
  { name: "Year", value: String(new Date(project.value.date).getUTCFullYear()) },
].filter((fact) => fact.value);

const hasStory = Boolean(project.value.body?.value?.length);
// Sections a project doesn't fill in are left out, so the sheets are numbered from what's there.
const sheets = [
  project.value.highlights?.length && "highlights",
  hasStory && "story",
  project.value.gallery?.length && "gallery",
].filter(Boolean);
const sheetOf = (name: string) => String(sheets.indexOf(name) + 2).padStart(2, "0");

// RiseText never breaks inside a word, so long German ones need a smaller size to fit.
const longest = Math.max(...project.value.title.split(" ").map((word) => word.length));
const titleSize = longest > 11 ? "text-[11vw] md:text-[9vw]" : "text-[17vw] md:text-[12vw]";

const cover = project.value.cover
  ? useImage()(project.value.cover, { width: 1200, height: 630, fit: "cover", format: "jpg", quality: 85 })
  : undefined;
if (cover && import.meta.server) prerenderRoutes([cover]);

usePageSeo(`${project.value.title} - Design By Faizi`, project.value.description, cover);

const { public: { siteUrl } } = useRuntimeConfig();
useHead({
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        name: project.value.title,
        description: project.value.description,
        image: project.value.cover ? `${siteUrl}${project.value.cover}` : undefined,
        url: `${siteUrl}${path}`,
        sameAs: project.value.url,
        creator: { "@type": "Person", name: site.value.name, url: siteUrl },
        keywords: project.value.tags.join(", "),
      }),
    },
  ],
});
</script>

<style scoped>
/* Fades out towards the headline, so the words always stay readable. */
.sign {
  mask-image: linear-gradient(to right, transparent 5%, rgb(0 0 0 / 35%) 45%, #000 75%);
}

@media (max-width: 47.99rem) {
  .sign {
    opacity: 0.4;
  }
}
</style>
