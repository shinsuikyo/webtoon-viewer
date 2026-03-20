import { db } from "@/server/db";
import { stories, chapters, characters } from "@/server/db/schema";
import {
  typesense,
  ensureCollections,
  COLLECTIONS,
} from "@/lib/typesense";

async function sync() {
  console.log("Ensuring Typesense collections…");
  await ensureCollections();

  // ── Stories ──────────────────────────────────────────────────────
  const allStories = await db.select().from(stories);
  console.log(`Syncing ${allStories.length} stories…`);

  if (allStories.length > 0) {
    // Clear and re-import
    try {
      await typesense.collections(COLLECTIONS.stories).documents().delete({
        filter_by: "created_at:>=0",
      });
    } catch {}

    const storyDocs = allStories.map((s) => ({
      id: s.id,
      title: s.title,
      slug: s.slug,
      description: s.description ?? "",
      created_at: Math.floor(s.createdAt.getTime() / 1000),
    }));

    await typesense
      .collections(COLLECTIONS.stories)
      .documents()
      .import(storyDocs, { action: "upsert" });
  }

  // Build a story title lookup for chapters/characters
  const storyTitleMap = new Map(allStories.map((s) => [s.id, s.title]));

  // ── Chapters ─────────────────────────────────────────────────────
  const allChapters = await db.select().from(chapters);
  console.log(`Syncing ${allChapters.length} chapters…`);

  if (allChapters.length > 0) {
    try {
      await typesense.collections(COLLECTIONS.chapters).documents().delete({
        filter_by: "created_at:>=0",
      });
    } catch {}

    const chapterDocs = allChapters.map((c) => ({
      id: c.id,
      storyId: c.storyId,
      storyTitle: storyTitleMap.get(c.storyId) ?? "",
      title: c.title,
      script: c.script ?? "",
      created_at: Math.floor(c.createdAt.getTime() / 1000),
    }));

    await typesense
      .collections(COLLECTIONS.chapters)
      .documents()
      .import(chapterDocs, { action: "upsert" });
  }

  // ── Characters ───────────────────────────────────────────────────
  const allCharacters = await db.select().from(characters);
  console.log(`Syncing ${allCharacters.length} characters…`);

  if (allCharacters.length > 0) {
    try {
      await typesense.collections(COLLECTIONS.characters).documents().delete({
        filter_by: "created_at:>=0",
      });
    } catch {}

    const characterDocs = allCharacters.map((c) => ({
      id: c.id,
      storyId: c.storyId,
      storyTitle: storyTitleMap.get(c.storyId) ?? "",
      name: c.name,
      bio: c.bio ?? "",
      created_at: Math.floor(c.createdAt.getTime() / 1000),
    }));

    await typesense
      .collections(COLLECTIONS.characters)
      .documents()
      .import(characterDocs, { action: "upsert" });
  }

  console.log("Typesense sync complete ✓");
}

sync().catch((err) => {
  console.error("Typesense sync failed:", err);
  process.exit(1);
});
