import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { router, publicProcedure } from "../trpc";
import { chapters } from "@/server/db/schema";

export const chapterRouter = router({
  listByStory: publicProcedure
    .input(z.object({ storyId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db
        .select()
        .from(chapters)
        .where(eq(chapters.storyId, input.storyId))
        .orderBy(asc(chapters.order), asc(chapters.createdAt));
    }),
  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.select().from(chapters).where(eq(chapters.id, input.id)).get();
    }),
  create: publicProcedure
    .input(
      z.object({
        storyId: z.string(),
        arcId: z.string().optional(),
        title: z.string().min(1),
        order: z.number().optional(),
        script: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const id = crypto.randomUUID();
      const now = new Date();
      const order = input.order ?? 0;
      await ctx.db.insert(chapters).values({
        id,
        storyId: input.storyId,
        arcId: input.arcId ?? null,
        title: input.title,
        order,
        script: input.script ?? null,
        createdAt: now,
        updatedAt: now,
      });
      return { id };
    }),
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(1).optional(),
        arcId: z.string().nullable().optional(),
        order: z.number().optional(),
        script: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const now = new Date();
      const updates: Partial<typeof chapters.$inferInsert> = { updatedAt: now };
      if (input.title != null) updates.title = input.title;
      if (input.arcId !== undefined) updates.arcId = input.arcId;
      if (input.order != null) updates.order = input.order;
      if (input.script !== undefined) updates.script = input.script;
      await ctx.db.update(chapters).set(updates).where(eq(chapters.id, input.id));
      return { id: input.id };
    }),
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(chapters).where(eq(chapters.id, input.id));
      return { id: input.id };
    }),
});
