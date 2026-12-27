<template>
  <div>
    <SheetLabel :number="number" :title="label" as="span" />
    <div class="mt-8 grid items-end gap-5 md:mt-12 md:grid-cols-12">
      <h2 v-reveal class="display text-[15vw] md:col-span-7 md:text-[8vw]">{{ title }}</h2>
      <p v-if="intro" v-reveal class="font-serif text-2xl leading-snug md:col-span-5 md:text-3xl">{{ intro }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ number: string; label: string; title: string; intro?: string }>();
</script>
