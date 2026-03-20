import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { router, publicProcedure } from "../trpc";
import { characters } from "@/server/db/schema";

export const characterRouter = router({
  listByStory: publicProcedure
    .input(z.object({ storyId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db
        .select()
        .from(characters)
        .where(eq(characters.storyId, input.storyId))
        .orderBy(asc(characters.name));
    }),
  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.select().from(characters).where(eq(characters.id, input.id)).get();
    }),
  create: publicProcedure
    .input(
      z.object({
        storyId: z.string(),
        name: z.string().min(1),
        bio: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const id = crypto.randomUUID();
      const now = new Date();
      await ctx.db.insert(characters).values({
        id,
        storyId: input.storyId,
        name: input.name,
        bio: input.bio ?? null,
        createdAt: now,
        updatedAt: now,
      });
      return { id };
    }),
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(1).optional(),
        bio: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const now = new Date();
      const updates: Partial<typeof characters.$inferInsert> = { updatedAt: now };
      if (input.name != null) updates.name = input.name;
      if (input.bio !== undefined) updates.bio = input.bio;
      await ctx.db.update(characters).set(updates).where(eq(characters.id, input.id));
      return { id: input.id };
    }),
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(characters).where(eq(characters.id, input.id));
      return { id: input.id };
    }),
});
