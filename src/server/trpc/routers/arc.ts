import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { router, publicProcedure } from "../trpc";
import { arcs } from "@/server/db/schema";

export const arcRouter = router({
  listByStory: publicProcedure
    .input(z.object({ storyId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db
        .select()
        .from(arcs)
        .where(eq(arcs.storyId, input.storyId))
        .orderBy(asc(arcs.order), asc(arcs.createdAt));
    }),
  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.select().from(arcs).where(eq(arcs.id, input.id)).get();
    }),
  create: publicProcedure
    .input(
      z.object({
        storyId: z.string(),
        title: z.string().min(1),
        order: z.number().optional(),
        summary: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const id = crypto.randomUUID();
      const now = new Date();
      const order = input.order ?? 0;
      await ctx.db.insert(arcs).values({
        id,
        storyId: input.storyId,
        title: input.title,
        order,
        summary: input.summary ?? null,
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
        order: z.number().optional(),
        summary: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const now = new Date();
      const updates: Partial<typeof arcs.$inferInsert> = { updatedAt: now };
      if (input.title != null) updates.title = input.title;
      if (input.order != null) updates.order = input.order;
      if (input.summary !== undefined) updates.summary = input.summary;
      await ctx.db.update(arcs).set(updates).where(eq(arcs.id, input.id));
      return { id: input.id };
    }),
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(arcs).where(eq(arcs.id, input.id));
      return { id: input.id };
    }),
});
