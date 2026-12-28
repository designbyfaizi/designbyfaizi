<template>
  <section class="sheet py-16 md:py-28">
    <SheetLabel :number="number" :title="site.sections.clients" />
    <ul class="mt-10 grid grid-cols-2 gap-2 md:mt-16 md:gap-3 lg:grid-cols-5">
      <li v-for="client in clients" :key="client.stem" v-reveal class="squircle overflow-hidden border">
        <component
          :is="client.url ? 'a' : 'div'"
          :href="client.url"
          target="_blank"
          rel="noopener noreferrer"
          :title="client.name"
          class="group relative flex aspect-3/2 items-center justify-center overflow-hidden p-6 md:p-8"
        >
          <span class="absolute inset-0 origin-bottom-left scale-0 bg-primary transition-transform duration-500 ease-out group-hover:scale-[1.5] group-hover:rotate-6" />
          <img
            :src="client.logo"
            :alt="client.name"
            loading="lazy"
            class="relative max-h-16 w-auto max-w-full transition-transform duration-300 group-hover:scale-110 dark:invert dark:group-hover:invert-0"
          />
        </component>
      </li>
      <!-- Takes the rest of the last row, so the wall ends flush however many logos there are. -->
      <li v-reveal :class="['squircle overflow-hidden border', rest]">
        <NuxtLink
          to="/contact"
          class="group flex h-full min-h-28 flex-col items-center justify-center gap-1 p-4 text-center hover:bg-foreground hover:text-background"
        >
          <span class="display text-3xl whitespace-nowrap md:text-4xl lg:text-3xl xl:text-4xl">Your logo</span>
          <span class="slug text-rose-ink">Goes here</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { ClientCollectionItem } from "@nuxt/content";

const props = withDefaults(defineProps<{ clients: ClientCollectionItem[]; number?: string }>(), { number: "07" });

const site = useSite();

const spans = ["lg:col-span-5", "lg:col-span-4", "lg:col-span-3", "lg:col-span-2", "lg:col-span-1"];
const rest = computed(() => [props.clients.length % 2 ? "col-span-1" : "col-span-2", spans[props.clients.length % 5]]);
</script>
