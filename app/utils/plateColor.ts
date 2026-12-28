// The plate behind a picture, in the picture's accent colour. Black and white pictures have
// no accent, so theirs is grey.
export const plateColor = (accent?: string | null) => accent || "var(--muted-foreground)";
