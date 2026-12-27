<template>
  <DialogRoot :open="isOpen" @update:open="(open) => !open && close()">
    <DialogPortal>
      <DialogOverlay as-child>
        <motion.div class="fixed inset-0 z-50 bg-background/80 backdrop-blur-md" :style="{ opacity: veil }" />
      </DialogOverlay>
      <!-- A full-screen layer, so the buttons stay put however wide each picture makes the card.
           The spacing shares the leftover height equally above, between and below. -->
      <DialogContent
        class="fixed inset-0 z-50 flex h-dvh flex-col items-center justify-evenly outline-none"
        @click.self="close()"
        @open-auto-focus="focusSelf"
      >
        <article v-if="selected" class="lightbox relative flex flex-col p-px max-sm:mt-auto max-sm:mb-6 sm:flex-row">
          <motion.div
            aria-hidden="true"
            class="squircle absolute inset-0 border border-foreground bg-card"
            :style="{ opacity: card }"
          />
          <!-- Stays on one element so the current picture holds until the next is ready. -->
          <motion.img
            ref="picture"
            :src="large(selected.image)"
            :alt="selected.title"
            :width="size.width"
            :height="size.height"
            :class="['lightbox-art relative z-10 block shrink-0 object-contain sm:object-cover', isLoading && 'is-loading']"
            :style="{ x, y, scale, clipPath, opacity: pictureOpacity, backgroundImage: preview }"
            @load="isLoading = false"
            @error="isLoading = false"
          />
          <motion.div class="lightbox-text relative flex min-h-0 flex-initial flex-col p-5 sm:flex-1 lg:p-8" :style="{ opacity: text, y: textY }">
            <AnimatePresence mode="wait" :initial="false">
              <motion.div
                :key="selected.stem"
                class="flex min-h-0 flex-initial flex-col gap-3 overflow-x-hidden overflow-y-auto sm:flex-1"
                :initial="{ opacity: 0, x: 16 * direction }"
                :animate="{ opacity: 1, x: 0 }"
                :exit="{ opacity: 0, x: -16 * direction }"
                :transition="{ duration: 0.16 }"
              >
                <p class="slug flex justify-between gap-3 pr-9">
                  <span class="text-rose-ink">{{ selected.series }}</span>
                  <span class="text-muted-foreground tabular-nums">{{ current + 1 }} / {{ pieces.length }}</span>
                </p>
                <DialogTitle class="display text-4xl sm:text-5xl lg:text-6xl">{{ selected.title }}</DialogTitle>
                <DialogDescription class="font-serif text-xl leading-snug text-foreground">
                  {{ selected.description }}
                </DialogDescription>
                <OutLink v-if="selected.link" :to="selected.link" class="mt-1 self-start">View on Instagram</OutLink>
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <motion.div class="absolute top-2 right-2 z-20" :style="{ opacity: text }">
            <Button variant="ghost" size="icon-sm" class="max-sm:bg-card" aria-label="Close" @click="close()">
              <Icon name="lucide:x" class="size-4" />
            </Button>
          </motion.div>
        </article>
        <motion.div class="flex gap-2 max-sm:mb-6" :style="{ opacity: text }">
          <Button variant="outline" size="sm" class="bg-card" @click="step(-1)">Previous</Button>
          <Button variant="outline" size="sm" class="bg-card" @click="step(1)">Next</Button>
        </motion.div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<script setup lang="ts">
import type { ArtCollectionItem } from "@nuxt/content";
import { animate, AnimatePresence, motion, useMotionValue, useTransform } from "motion-v";
import { onKeyStroke } from "@vueuse/core";
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import { land, lift } from "@/lib/motion";

// `thumb` finds the picture on the page that a piece grows out of and returns to.
const props = defineProps<{
  pieces: ArtCollectionItem[];
  thumb: (piece: ArtCollectionItem) => HTMLImageElement | null | undefined;
}>();

const img = useImage();
const large = (image: string) => img(image, { width: 1600, format: "webp" });

const isOpen = ref(false);
const isLoading = ref(false);
const current = ref(0);
const direction = ref(1);
const selected = computed(() => props.pieces[current.value]);
const picture = useTemplateRef<{ $el: HTMLImageElement }>("picture");
// Holds the picture's shape until the large file arrives.
const size = reactive({ width: 640, height: 640 });
const preview = ref("none");

// One spring runs the whole thing: 0 is the thumbnail on the page, 1 is the open lightbox.
// The large picture itself starts at the thumbnail's place, size and crop. It scales evenly
// while the crop opens up, so it is never stretched, and closing midway just turns it around.
type Flight = { x: number; y: number; scale: number; insetX: number; insetY: number; corner: number; corners: number[] };
let flight: Flight | null = null;
const progress = useMotionValue(0);
const revision = useMotionValue(0);
const ready = useMotionValue(0);
const mix = (from: number, to: number, at: number) => from + (to - from) * at;
const between = (at: number, from: number, to: number) => Math.min(1, Math.max(0, (at - from) / (to - from)));
const follow = <T extends string | number>(value: (at: number) => T) =>
  useTransform([progress, revision, ready], ([at]: number[]) => value(at!));

const x = follow((at) => (flight ? mix(flight.x, 0, at) : 0));
const y = follow((at) => (flight ? mix(flight.y, 0, at) : 0));
const scale = follow((at) => (flight ? mix(flight.scale, 1, at) : mix(0.96, 1, at)));
const clipPath = follow((at) => {
  if (!flight || at === 1) return "none";
  const open = Math.min(1, at);
  const { insetX, insetY, corner, corners } = flight;
  const round = corners.map((end) => `${mix(corner, end, open)}px`).join(" ");
  return `inset(${insetY * (1 - open)}px ${insetX * (1 - open)}px round ${round})`;
});
const pictureOpacity = follow((at) => (!ready.get() ? 0 : flight ? 1 : between(at, 0, 0.6)));
const veil = follow((at) => between(at, 0, 0.7));
const card = follow((at) => between(at, 0.35, 0.9));
const text = follow((at) => between(at, 0.55, 1));
const textY = follow((at) => 14 * (1 - between(at, 0.55, 1)));

let hidden: HTMLElement | null = null;
const putBack = () => {
  if (hidden) hidden.style.visibility = "";
  hidden = null;
};

const planFlight = (thumb: HTMLImageElement | null | undefined) => {
  putBack();
  flight = null;
  const target = picture.value?.$el;
  const from = thumb?.getBoundingClientRect();
  // Nothing to fly to when the thumbnail is off to the side, as in the strip on the home page.
  const onScreen = from && from.width > 0 && from.left < innerWidth && from.right > 0 && from.top < innerHeight && from.bottom > 0;
  if (target && thumb && onScreen) {
    revision.set(revision.get() + 1);
    const to = { left: 0, top: 0, width: target.offsetWidth, height: target.offsetHeight };
    const frame = target.offsetParent!.getBoundingClientRect();
    to.left = frame.left + target.offsetLeft;
    to.top = frame.top + target.offsetTop;
    const natural = { width: thumb.naturalWidth || 1, height: thumb.naturalHeight || 1 };
    const fit = getComputedStyle(target).objectFit === "contain" ? Math.min : Math.max;
    const shown = Math.max(from.width / natural.width, from.height / natural.height);
    const opened = fit(to.width / natural.width, to.height / natural.height);
    const start = shown / opened;
    const styles = getComputedStyle(target);
    flight = {
      x: from.left + from.width / 2 - (to.left + to.width / 2),
      y: from.top + from.height / 2 - (to.top + to.height / 2),
      scale: start,
      insetX: Math.max(0, (to.width - from.width / start) / 2),
      insetY: Math.max(0, (to.height - from.height / start) / 2),
      corner: (parseFloat(getComputedStyle(thumb).borderTopLeftRadius) || 0) / start,
      corners: [styles.borderTopLeftRadius, styles.borderTopRightRadius, styles.borderBottomRightRadius, styles.borderBottomLeftRadius].map((radius) => parseFloat(radius) || 0),
    };
    // The whole frame, so the plate behind the picture does not show while it is away.
    hidden = thumb.parentElement ?? thumb;
    hidden.style.visibility = "hidden";
  }
  revision.set(revision.get() + 1);
};

const motionOff = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const measure = (thumb: HTMLImageElement | null | undefined) => {
  size.width = thumb?.naturalWidth || 640;
  size.height = thumb?.naturalHeight || 640;
};

let closing = false;

const open = async (index: number) => {
  if (isOpen.value) return;
  const piece = props.pieces[index];
  if (!piece) return;
  const thumb = props.thumb(piece);
  current.value = index;
  measure(thumb);
  // The thumbnail's own file fills in until the large one has loaded.
  preview.value = thumb?.currentSrc ? `url("${thumb.currentSrc}")` : "none";
  closing = false;
  flight = null;
  progress.jump(0);
  ready.jump(0);
  isOpen.value = true;
  for (let tries = 0; tries < 10 && !picture.value?.$el?.offsetWidth; tries++) await nextTick();
  if (!motionOff()) planFlight(thumb);
  ready.set(1);
  if (motionOff()) progress.jump(1);
  else animate(progress, 1, lift);
};

const close = async () => {
  if (!isOpen.value || closing) return;
  closing = true;
  if (!motionOff()) {
    // Fully open: aim for the piece on show now, which may not be the one that was clicked.
    if (progress.get() > 0.98) {
      const thumb = selected.value && props.thumb(selected.value);
      const box = thumb?.getBoundingClientRect();
      if (thumb && box && (box.top < 56 || box.bottom > innerHeight) && box.left < innerWidth && box.right > 0) {
        window.scrollBy({ top: box.top + box.height / 2 - innerHeight / 2, behavior: "instant" });
      }
      planFlight(thumb);
    }
    await animate(progress, 0, land).finished;
  }
  putBack();
  isOpen.value = false;
};

const step = (change: number) => {
  if (!isOpen.value || closing) return;
  const total = props.pieces.length;
  direction.value = change;
  preview.value = "none";
  isLoading.value = true;
  current.value = (current.value + change + total) % total;
  measure(selected.value && props.thumb(selected.value));
};

// Fetches the pictures on either side so stepping to them is instant.
watch([isOpen, current], ([open, index]) => {
  if (!open) return;
  const total = props.pieces.length;
  [-1, 1].forEach((change) => {
    new Image().src = large(props.pieces[(index + change + total) % total]!.image);
  });
});

// Starts loading the large file as soon as the pointer is over a thumbnail.
const warm = (index: number) => {
  const piece = props.pieces[index];
  if (piece) new Image().src = large(piece.image);
};

const focusSelf = (event: Event) => {
  event.preventDefault();
  (event.target as HTMLElement | null)?.focus({ preventScroll: true });
};

onKeyStroke("ArrowRight", () => step(1));
onKeyStroke("ArrowLeft", () => step(-1));
onBeforeUnmount(putBack);

defineExpose({ open, warm });
</script>

<style scoped>
/* Phones: the card keeps its width and each picture sets its own height. Tall
   pictures stop at a height limit, with the card showing at the sides. */
.lightbox {
  /* The screen, less three 1.5rem gaps, the buttons and the card's border. */
  --frame: calc(100dvh - 6.5rem - 2px);
  --inner: max(0px, var(--corner) - 1px);
  box-sizing: content-box;
  width: 94vw;
  max-height: var(--frame);
}

.lightbox-art {
  width: 100%;
  height: auto;
  max-height: max(94vw, var(--frame) * 0.6);
  border-radius: var(--inner) var(--inner) 0 0;
  corner-shape: var(--bend);
  background: center / contain no-repeat;
  transition: filter 0.2s;
  will-change: transform, clip-path;
}

.lightbox-art.is-loading {
  filter: opacity(0.4);
  transition-delay: 0.15s;
}

/* Larger screens: the height is set per screen size and the picture decides the
   width, so there are never bars. A picture too wide for the screen is cropped. */
@media (min-width: 40rem) {
  .lightbox {
    --text: min(24rem, 40vw);
    --art: min(var(--frame), 94vw - var(--text));
    width: fit-content;
    max-height: none;
    height: var(--art);
  }

  .lightbox-art {
    width: auto;
    height: var(--art);
    max-width: calc(94vw - var(--text));
    max-height: none;
    border-radius: var(--inner) 0 0 var(--inner);
    background-size: cover;
  }

  .lightbox-text {
    width: var(--text);
    min-width: var(--text);
  }
}
</style>
