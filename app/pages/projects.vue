<template>
  <main>
    <PageHero :title="site.projects.heading" label="Client work and my own">
      <RiseText :text="site.projects.intro" class="font-serif text-2xl leading-snug md:text-3xl" :delay="0.4" />
    </PageHero>
    <section class="sheet py-14 md:py-24">
      <SheetLabel number="02" title="Client work" />
      <div class="mt-10 flex flex-col gap-20 md:mt-16 md:gap-32">
        <WorkSpread
          v-for="(project, index) in projects"
          :key="project.stem"
          :project="project"
          :index="index"
        />
      </div>
    </section>
    <!-- /creations redirects here (routeRules in nuxt.config.ts). -->
    <section id="creations" class="sheet border-t py-14 md:py-24">
      <SheetLabel number="03" title="Things I own" as="span" />
      <div class="mt-8 grid items-end gap-5 md:mt-12 md:grid-cols-12">
        <h2 class="display text-[16vw] md:col-span-7 md:text-[9vw]">{{ site.creations.heading }}</h2>
        <p class="font-serif text-2xl leading-snug md:col-span-5 md:text-3xl">{{ site.creations.intro }}</p>
      </div>
      <ol class="mt-10 flex flex-col gap-10 md:mt-16">
        <li v-for="(creation, index) in creations" :key="creation.stem" v-reveal>
          <CreationCard :creation="creation" :index="index" />
        </li>
        <li v-reveal class="flex flex-col items-center gap-2 border border-dashed border-foreground/50 p-10 text-center md:p-16">
          <p class="display text-5xl md:text-7xl">More on press</p>
          <p class="font-serif text-xl italic">This sheet is still drying.</p>
        </li>
      </ol>
    </section>
    <ClientWall :clients="clients ?? []" />
    <ClosingCall />
  </main>
</template>

<script setup lang="ts">
const site = useSite();

const { data: projects } = await useProjects();
const { data: creations } = await useCreations();
const { data: clients } = await useClients();

usePageSeo("Work - Design By Faizi", site.value.projects.intro);
</script>
