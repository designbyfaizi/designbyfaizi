// Shared motion settings, so every animation on the site feels related.
export const snappy = { type: "spring", stiffness: 420, damping: 30 } as const;
export const gentle = { type: "spring", stiffness: 180, damping: 24 } as const;
// A picture leaving the page for the lightbox, and settling back into its place.
export const lift = { type: "spring", visualDuration: 0.48, bounce: 0.14 } as const;
export const land = { type: "spring", visualDuration: 0.36, bounce: 0 } as const;
export const press = [0.76, 0, 0.24, 1] as const;

export const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: gentle },
};

export const stagger = (gap = 0.07, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});
