<template>
  <main>
    <PageHero :title="site.art.heading" label="Contact sheet" :plate="10">
      <RiseText :text="site.art.intro" class="font-serif text-2xl leading-snug md:text-3xl" :delay="0.4" />
      <div class="mt-5 flex flex-wrap gap-3">
        <Button
          v-for="account in accounts"
          :key="account"
          as="a"
          :href="`https://www.instagram.com/${account}/`"
          target="_blank"
          rel="noopener noreferrer"
          variant="outline"
          size="sm"
          class="normal-case"
        >
          @{{ account }}
        </Button>
      </div>
    </PageHero>

    <section class="sheet py-12 md:py-20">
      <Tabs v-model="activeSeries">
        <TabsList class="h-auto w-full flex-wrap justify-start gap-1 rounded-none bg-transparent p-0">
          <TabsTrigger
            v-for="series in seriesList"
            :key="series"
            :value="series"
            class="slug relative h-auto flex-none rounded-none border-0 px-3 py-2 data-[state=active]:bg-transparent data-[state=active]:text-ink data-[state=active]:shadow-none dark:data-[state=active]:bg-transparent"
            :class="activeSeries === series ? 'dark:!text-ink' : ''"
          >
            <motion.span
              v-if="activeSeries === series"
              layout-id="art-tab"
              class="squircle-xs absolute inset-0 bg-primary"
              :transition="snappy"
            />
            <span class="relative">{{ series }}</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <motion.ul layout class="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" :initial="false">
          <motion.li
            v-for="(piece, index) in visible"
            :key="piece.stem"
            layout
            data-enter
            :initial="{ opacity: 0, y: 24 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, scale: 0.95 }"
            :transition="snappy"
          >
            <button type="button" class="group block w-full text-left" aria-haspopup="dialog" @click="lightbox?.open(index)" @pointerenter="lightbox?.warm(index)">
              <div class="squircle relative aspect-square">
                <!-- 1px smaller than the picture, so no colour shows around its corners at rest. -->
                <span :style="{ '--plate': plateColor(piece.accent) }" class="squircle absolute inset-px bg-(--plate) transition-transform duration-300 group-hover:translate-x-2 group-hover:translate-y-2" />
                <NuxtImg
                  format="webp"
                  :src="piece.image"
                  :data-thumb="piece.stem"
                  :alt="`${piece.title}. ${piece.description}`"
                  width="640"
                  loading="lazy"
                  class="squircle relative size-full bg-white object-cover"
                />
              </div>
              <p class="slug mt-2 flex justify-between gap-3">
                <span class="text-rose-ink">{{ index + 1 }}A</span>
                <span class="truncate">{{ piece.title }}</span>
              </p>
            </button>
          </motion.li>
        </AnimatePresence>
      </motion.ul>
    </section>

    <ArtLightbox ref="lightbox" :pieces="visible" :thumb="thumb" />
  </main>
</template>

<script setup lang="ts">
import { AnimatePresence, motion } from "motion-v";
import { snappy } from "@/lib/motion";

const site = useSite();
const accounts = ["khakcsar", "khak.csar"];

const { data: artworks } = await useArtworks();
const pieces = computed(() => artworks.value ?? []);

const activeSeries = ref("Everything");
const seriesList = computed(() => [
  "Everything",
  ...new Set(pieces.value.map((piece) => piece.series)),
]);
const visible = computed(() =>
  activeSeries.value === "Everything"
    ? pieces.value
    : pieces.value.filter((piece) => piece.series === activeSeries.value),
);

const lightbox = useTemplateRef("lightbox");
const thumb = (piece: { stem: string }) => document.querySelector<HTMLImageElement>(`[data-thumb="${piece.stem}"]`);

usePageSeo("Art - Design By Faizi", site.value.art.intro);
</script>
