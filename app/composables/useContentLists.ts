import type { CreationCollectionItem } from "@nuxt/content";

// What a card needs. The rest of a project (its story, highlights and gallery) only
// loads on its own page.
export type WorkItem = Pick<
  CreationCollectionItem,
  "path" | "title" | "type" | "description" | "image" | "cover" | "accent" | "url" | "github_url" | "tags" | "date"
>;

export const useProjects = () =>
  useAsyncData(
    "projects",
    () =>
      queryCollection("project")
        .select("path", "title", "type", "description", "image", "cover", "accent", "url", "tags", "date")
        .order("date", "DESC")
        .all(),
    { getCachedData: fromPayload },
  );

export const useCreations = () =>
  useAsyncData(
    "creations",
    () =>
      queryCollection("creation")
        .select("path", "title", "type", "description", "image", "cover", "accent", "url", "github_url", "tags", "date")
        .order("date", "DESC")
        .all(),
    { getCachedData: fromPayload },
  );

export const useClients = () =>
  useAsyncData("clients", () => queryCollection("client").order("order", "ASC").all(), {
    getCachedData: fromPayload,
  });

export const useArtworks = () =>
  useAsyncData("art", () => queryCollection("art").order("order", "ASC").all(), {
    getCachedData: fromPayload,
  });

export const usePosts = () =>
  useAsyncData(
    "blog",
    () =>
      queryCollection("blog")
        .where("published", "=", true)
        .select("path", "title", "description", "featured_image", "tags", "created_at", "rawbody")
        .order("created_at", "DESC")
        .order("title", "ASC")
        .all(),
    {
      getCachedData: fromPayload,
      transform: (items) =>
        items.map(({ rawbody, ...post }) => ({ ...post, minutes: readingMinutes(rawbody) })),
    },
  );
