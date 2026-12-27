<template>
  <article class="grid gap-8 border border-foreground bg-card p-5 md:grid-cols-12 md:p-10">
    <a
      v-if="creation.cover && creation.url"
      :href="creation.url"
      target="_blank"
      rel="noopener noreferrer"
      class="group block self-start overflow-hidden border border-foreground md:col-span-7"
      :aria-label="`Visit ${creation.title}`"
    >
      <NuxtImg
        format="webp"
        :src="creation.cover"
        :alt="`${creation.title} screenshot`"
        width="1100"
        loading="lazy"
        class="block h-auto w-full transition-transform duration-700 [aspect-ratio:auto_8/5] group-hover:scale-105"
      />
    </a>
    <div v-else class="md:col-span-4">
      <motion.div
        class="flex aspect-square w-full items-center justify-center bg-foreground p-[18%]"
        :while-hover="{ rotate: -3, scale: 1.02 }"
        :transition="snappy"
      >
        <img :src="creation.image" :alt="`${creation.title} logo`" class="size-full object-contain" />
      </motion.div>
    </div>
    <div :class="['flex flex-col', creation.cover && creation.url ? 'md:col-span-5' : 'md:col-span-8']">
      <p class="slug text-rose-ink">{{ String(index + 1).padStart(2, "0") }} / {{ creation.type }}</p>
      <h3 class="display mt-4 text-6xl md:text-7xl">{{ creation.title }}</h3>
      <p class="mt-5 max-w-2xl font-serif text-xl leading-snug text-pretty md:text-2xl">{{ creation.description }}</p>
      <dl class="slug mt-8 grid border-t md:grid-cols-[6rem_1fr]">
        <dt class="pt-3 text-muted-foreground md:py-3">Built with</dt>
        <dd class="py-3"><TagList :tags="creation.tags" /></dd>
        <template v-if="creation.url">
          <dt class="border-t pt-3 text-muted-foreground md:py-3">Live</dt>
          <dd class="py-3 md:border-t">
            <OutLink :to="creation.url">{{ creation.url.split("https://")[1] }}</OutLink>
          </dd>
        </template>
        <template v-if="creation.github_url">
          <dt class="border-t pt-3 text-muted-foreground md:py-3">Source</dt>
          <dd class="py-3 md:border-t"><OutLink :to="creation.github_url">Github</OutLink></dd>
        </template>
      </dl>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { CreationCollectionItem } from "@nuxt/content";
import { motion } from "motion-v";
import { snappy } from "@/lib/motion";

defineProps<{ creation: CreationCollectionItem; index: number }>();
</script>
