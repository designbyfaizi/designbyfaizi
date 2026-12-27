<template>
  <main>
    <PageHero :title="site.projects.heading" label="Client work and my own">
      <template #aside>
        <ol class="border-t">
          <li v-for="(item, index) in all" :key="item.path" class="border-b">
            <NuxtLink :to="item.path" class="group slug flex items-baseline gap-4 py-3 transition-colors hover:text-rose-ink">
              <span class="text-rose-ink">{{ String(index + 1).padStart(2, "0") }}</span>
              <span class="flex-1 transition-transform duration-300 group-hover:translate-x-2">{{ item.title }}</span>
              <span class="text-muted-foreground">{{ item.type }}</span>
            </NuxtLink>
          </li>
        </ol>
      </template>
      <RiseText :text="site.projects.intro" class="font-serif text-2xl leading-snug md:text-3xl" :delay="0.4" />
    </PageHero>

    <section class="sheet py-14 md:py-24">
      <SectionHead number="02" label="For others" :title="site.projects.client_heading" :intro="site.projects.client_intro" />
      <div class="mt-14 flex flex-col gap-20 md:mt-20 md:gap-32">
        <WorkSpread v-for="(project, index) in projects" :key="project.path" :project="project" :index="index" />
      </div>
    </section>

    <ClientWall :clients="clients ?? []" number="03" />

    <!-- /creations redirects here (routeRules in nuxt.config.ts). -->
    <section id="creations" class="sheet border-t py-14 md:py-24">
      <SectionHead number="04" label="Things I own" :title="site.creations.heading" :intro="site.creations.intro" />
      <div class="mt-14 flex flex-col gap-20 md:mt-20 md:gap-32">
        <!-- Numbers carry on from the client work, to match the list at the top. -->
        <WorkSpread
          v-for="(creation, index) in creations"
          :key="creation.path"
          :project="creation"
          :index="(projects?.length ?? 0) + index"
        />
      </div>
    </section>
    <ClosingCall />
  </main>
</template>

<script setup lang="ts">
const site = useSite();

const { data: projects } = await useProjects();
const { data: creations } = await useCreations();
const { data: clients } = await useClients();

const all = computed(() => [...(projects.value ?? []), ...(creations.value ?? [])]);

usePageSeo("Work - Design By Faizi", site.value.projects.intro);
</script>
