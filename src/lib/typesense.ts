import Typesense from "typesense";
import type { CollectionCreateSchema } from "typesense/lib/Typesense/Collections";

const TYPESENSE_HOST = process.env.TYPESENSE_HOST ?? "localhost";
const TYPESENSE_PORT = Number(process.env.TYPESENSE_PORT) || 8108;
const TYPESENSE_PROTOCOL = process.env.TYPESENSE_PROTOCOL ?? "http";
const TYPESENSE_API_KEY = process.env.TYPESENSE_API_KEY ?? "xyz";

export const typesense = new Typesense.Client({
  nodes: [
    {
      host: TYPESENSE_HOST,
      port: TYPESENSE_PORT,
      protocol: TYPESENSE_PROTOCOL,
    },
  ],
  apiKey: TYPESENSE_API_KEY,
  connectionTimeoutSeconds: 5,
});

export const COLLECTIONS = {
  stories: "stories",
  chapters: "chapters",
  characters: "characters",
} as const;

export const storySchema: CollectionCreateSchema = {
  name: COLLECTIONS.stories,
  fields: [
    { name: "id", type: "string" },
    { name: "title", type: "string" },
    { name: "slug", type: "string" },
    { name: "description", type: "string", optional: true },
    { name: "created_at", type: "int64" },
  ],
  default_sorting_field: "created_at",
};

export const chapterSchema: CollectionCreateSchema = {
  name: COLLECTIONS.chapters,
  fields: [
    { name: "id", type: "string" },
    { name: "storyId", type: "string", facet: true },
    { name: "storyTitle", type: "string" },
    { name: "title", type: "string" },
    { name: "script", type: "string", optional: true },
    { name: "created_at", type: "int64" },
  ],
  default_sorting_field: "created_at",
};

export const characterSchema: CollectionCreateSchema = {
  name: COLLECTIONS.characters,
  fields: [
    { name: "id", type: "string" },
    { name: "storyId", type: "string", facet: true },
    { name: "storyTitle", type: "string" },
    { name: "name", type: "string" },
    { name: "bio", type: "string", optional: true },
    { name: "created_at", type: "int64" },
  ],
  default_sorting_field: "created_at",
};

export async function ensureCollections() {
  const schemas = [storySchema, chapterSchema, characterSchema];
  const existing = await typesense.collections().retrieve();
  const existingNames = new Set(existing.map((c) => c.name));

  for (const schema of schemas) {
    if (!existingNames.has(schema.name)) {
      await typesense.collections().create(schema);
    }
  }
}
