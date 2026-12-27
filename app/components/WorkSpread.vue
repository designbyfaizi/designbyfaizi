<template>
  <article>
    <div v-reveal class="slug flex items-baseline gap-3">
      <span class="text-rose-ink">No. {{ String(index + 1).padStart(2, "0") }}</span>
      <span class="h-px flex-1 bg-foreground/25" />
      <span>{{ project.type }}</span>
      <span class="text-muted-foreground">{{ new Date(project.date).getUTCFullYear() }}</span>
    </div>
    <div class="mt-5 grid items-center gap-8 md:mt-7 md:grid-cols-12">
      <!-- The title below links to the same page, so screen readers and the keyboard skip this one. -->
      <NuxtLink
        :to="project.path"
        tabindex="-1"
        aria-hidden="true"
        :class="['block md:col-span-7', flipped && 'md:order-2 md:col-start-6']"
      >
        <WorkFrame :work="project" alt="" />
      </NuxtLink>

      <div :class="['md:col-span-5', flipped ? 'md:order-1 md:row-start-1 md:pr-4' : 'md:pl-4']">
        <h3 v-reveal class="display text-[11vw] [overflow-wrap:anywhere] md:text-[4.1vw]">
          <NuxtLink :to="project.path" class="transition-colors hover:text-rose-ink">{{ project.title }}</NuxtLink>
        </h3>
        <p v-reveal class="mt-5 font-serif text-xl leading-snug text-pretty md:text-2xl">{{ project.description }}</p>
        <TagList v-reveal :tags="project.tags" class="mt-6" />
        <div v-reveal class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button :as="NuxtLink" :to="project.path" :aria-label="`View project: ${project.title}`">View project</Button>
          <OutLink v-if="project.url" :to="project.url">{{ bareUrl(project.url) }}</OutLink>
          <OutLink v-if="project.github_url" :to="project.github_url">Source on GitHub</OutLink>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
const props = defineProps<{ project: WorkItem; index: number }>();

const NuxtLink = resolveComponent("NuxtLink");
const flipped = computed(() => props.index % 2 === 1);
</script>
