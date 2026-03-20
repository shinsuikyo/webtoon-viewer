import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { router, publicProcedure } from "../trpc";
import { panels } from "@/server/db/schema";

export const panelRouter = router({
  listByChapter: publicProcedure
    .input(z.object({ chapterId: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db
        .select()
        .from(panels)
        .where(eq(panels.chapterId, input.chapterId))
        .orderBy(asc(panels.order));
    }),

  create: publicProcedure
    .input(
      z.object({
        chapterId: z.string(),
        imageUrl: z.string().url(),
        order: z.number().optional(),
        alt: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db
        .select()
        .from(panels)
        .where(eq(panels.chapterId, input.chapterId));
      const order = input.order ?? existing.length;
      const now = new Date();
      const id = crypto.randomUUID();
      await ctx.db.insert(panels).values({
        id,
        chapterId: input.chapterId,
        order,
        imageUrl: input.imageUrl,
        alt: input.alt ?? null,
        createdAt: now,
        updatedAt: now,
      });
      return { id };
    }),

  reorder: publicProcedure
    .input(z.object({ id: z.string(), order: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const now = new Date();
      await ctx.db
        .update(panels)
        .set({ order: input.order, updatedAt: now })
        .where(eq(panels.id, input.id));
      return { id: input.id };
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(panels).where(eq(panels.id, input.id));
      return { id: input.id };
    }),
});
