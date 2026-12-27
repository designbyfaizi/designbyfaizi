<template>
  <DialogRoot v-model:open="isOpen">
    <span id="open-menu-label" hidden>Open menu</span>
    <DialogTrigger
      aria-labelledby="open-menu-label"
      class="border-foreground before:content-['Menu'] md:hidden"
      :class="toggle"
    />
    <DialogPortal>
      <DialogContent
        as-child
        aria-describedby=""
        class="fixed inset-0 z-[70] focus:outline-none"
      >
        <motion.div
          class="menu flex no-scrollbar h-dvh w-full flex-col justify-between overflow-y-auto bg-primary text-ink [--knob:var(--color-ink)]"
          :initial="{ clipPath: 'inset(0 0 100% 0)' }"
          :animate="{ clipPath: 'inset(0 0 0% 0)' }"
          :transition="{ duration: 0.5, ease: press }"
        >
          <DialogTitle class="sr-only">Menu</DialogTitle>
          <!-- Same row as SiteHeader, so Close lands exactly on top of Menu. -->
          <div class="sheet !sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between bg-primary">
            <span class="slug">Design By Faizi</span>
            <DialogClose class="border-ink" :class="toggle">Close</DialogClose>
          </div>
          <motion.ul
            class="sheet my-8 flex flex-col gap-1"
            :variants="stagger(0.05, 0.15)"
            initial="hidden"
            animate="show"
          >
            <li v-for="navLink in links" :key="navLink.to" class="overflow-hidden">
              <motion.div :variants="line">
                <NuxtLink :to="navLink.to" class="display block text-[19vw]">{{ navLink.name }}</NuxtLink>
              </motion.div>
            </li>
          </motion.ul>
          <div class="sheet slug flex flex-wrap items-end justify-between gap-4 pb-5">
            <ThemeToggle />
            <a :href="`mailto:${site.email}`" class="text-right normal-case">{{ site.email }}</a>
          </div>
        </motion.div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import { motion } from "motion-v";
import {
  DialogClose,
  DialogContent,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "reka-ui";
import { gentle, press, stagger } from "@/lib/motion";

const route = useRoute();
const site = useSite();

const isOpen = ref(false);
const links = [{ name: "Home", to: "/" }, ...navLinks, { name: "Contact", to: "/contact" }];

// Menu and Close share one fixed size, so the button doesn't change when it's pressed.
const toggle = "slug squircle-xs flex h-9 w-18 shrink-0 items-center justify-center border";

const line = {
  hidden: { y: "105%" },
  show: { y: "0%", transition: gentle },
};

watch(() => route.path, () => {
  isOpen.value = false;
});
</script>

<style scoped>
/* The dialog waits for this to finish before it removes the menu. */
.menu[data-state="closed"] {
  animation: roll-up 0.4s cubic-bezier(0.76, 0, 0.24, 1) forwards;
}

@keyframes roll-up {
  from {
    clip-path: inset(0 0 0% 0);
  }
  to {
    clip-path: inset(0 0 100% 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .menu[data-state="closed"] {
    animation: none;
  }
}
</style>
