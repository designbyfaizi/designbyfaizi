<template>
  <!-- The picture is the black plate and a plate in its accent colour sits behind it. They start further out of
       register and close up as the sheet scrolls in; on hover they line up exactly. -->
  <div ref="frame" class="relative" @pointerenter="hover.set(1)" @pointerleave="hover.set(0)">
    <motion.div aria-hidden="true" class="squircle absolute inset-0 bg-(--plate)" :style="{ '--plate': plateColor(work.accent), x: offset, y: offset }" />
    <div class="squircle relative overflow-hidden border framed bg-card">
      <motion.div v-if="work.cover" :style="{ scale: zoom }">
        <NuxtImg
          format="webp"
          :src="work.cover"
          :alt="alt"
          :width="width"
          :loading="eager ? 'eager' : 'lazy'"
          class="block h-auto w-full [aspect-ratio:auto_8/5]"
        />
      </motion.div>
      <div v-else class="flex aspect-8/5 items-center justify-center bg-foreground p-[12%]">
        <img :src="work.image" :alt="alt" class="size-full object-contain" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion-v";
import { usePreferredReducedMotion } from "@vueuse/core";
import { snappy } from "@/lib/motion";

withDefaults(
  defineProps<{ work: Pick<WorkItem, "cover" | "image" | "accent">; alt: string; width?: number; eager?: boolean }>(),
  { width: 1100 },
);

const LOOSE = 20;
const SET = 10;

const frame = useTemplateRef<HTMLElement>("frame");
const reduced = usePreferredReducedMotion();
const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "center center"] });
const hover = useMotionValue(0);
const closed = useSpring(hover, snappy);
// The picture settles to its true size as the plates close up, and leans in a little on hover.
const zoom = useTransform([scrollYProgress, closed], ([scrolled, near]: number[]) =>
  reduced.value === "reduce" ? 1 : 1.07 - 0.07 * scrolled! + 0.025 * near!,
);
const offset = useTransform([scrollYProgress, closed], ([scrolled, shut]: number[]) => {
  const rest = reduced.value === "reduce" ? SET : LOOSE + (SET - LOOSE) * scrolled!;
  return rest * (1 - shut!);
});
</script>
