<template>
  <!-- A project's logo, hung behind its headline: lit up as a neon sign, cut out of a picture,
       or printed as two plates. Purely decorative, the headline says the name. -->
  <motion.div ref="sign" aria-hidden="true" class="pointer-events-none select-none" :style="{ y: drift }">
    <template v-if="emblem.style === 'neon'">
      <svg class="absolute size-0">
        <filter :id="filterId" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="wide" />
          <feComposite in="wide" in2="SourceAlpha" operator="out" result="tube" />
          <feFlood :flood-color="color" />
          <feComposite in2="tube" operator="in" result="lit" />
          <feGaussianBlur in="lit" stdDeviation="22" result="far" />
          <feGaussianBlur in="lit" stdDeviation="6" result="near" />
          <feMerge>
            <feMergeNode in="far" />
            <feMergeNode in="far" />
            <feMergeNode in="near" />
            <feMergeNode in="near" />
            <feMergeNode in="lit" />
          </feMerge>
        </filter>
      </svg>
      <img :src="emblem.logo" alt="" class="neon size-full object-contain object-right p-6 md:p-10" :style="{ filter: `url(#${filterId})` }" />
    </template>

    <div v-else-if="emblem.style === 'picture'" class="cutout relative size-full overflow-hidden" :style="mask">
      <img v-if="emblem.picture" :src="emblem.picture" alt="" class="pan absolute inset-0 size-full object-cover" />
      <div class="absolute inset-0 mix-blend-soft-light" :style="{ background: `linear-gradient(160deg, transparent 30%, ${color})` }" />
    </div>

    <div v-else class="relative size-full">
      <motion.div class="cutout absolute inset-0 bg-primary" :style="{ ...mask, x, y }" />
      <div class="cutout dots absolute inset-0 text-foreground" :style="mask" />
    </div>
  </motion.div>
</template>

<script setup lang="ts">
import { motion, useScroll, useTransform } from "motion-v";
import { usePreferredReducedMotion } from "@vueuse/core";

const props = defineProps<{
  emblem: { logo: string; style: "neon" | "picture" | "print"; picture?: string; color?: string };
}>();

const color = computed(() => props.emblem.color ?? "var(--primary)");
const filterId = `neon-${useId()}`;
const mask = computed(() => ({ "--logo": `url("${props.emblem.logo}")` }));

const { x, y } = useRegistration(12, 12);
const reduced = usePreferredReducedMotion();
const { scrollY } = useScroll();
const drift = useTransform(scrollY, (top: number) => (reduced.value === "reduce" ? 0 : top * 0.18));
</script>

<style scoped>
.cutout {
  mask: var(--logo) right center / contain no-repeat;
}

/* Halftone that thins out towards the bottom, so the rose plate shows through. */
.dots {
  background:
    linear-gradient(currentColor, currentColor) top / 100% 46% no-repeat,
    radial-gradient(circle, currentColor 42%, transparent 46%) 0 0 / 9px 9px;
}

.pan {
  scale: 1.15;
}

@media (prefers-reduced-motion: no-preference) {
  .pan {
    animation: pan 18s ease-in-out infinite alternate;
  }

  .neon {
    animation: strike 1.5s 0.5s linear both;
  }
}

@keyframes pan {
  from {
    translate: -5% 3%;
  }
  to {
    translate: 5% -3%;
  }
}

/* A tube catching when it is switched on. */
@keyframes strike {
  0%, 7%, 11%, 24%, 30% {
    opacity: 0.12;
  }
  8%, 10%, 25%, 28% {
    opacity: 0.8;
  }
  34%, 100% {
    opacity: 1;
  }
}
</style>
