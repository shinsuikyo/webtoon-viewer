import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { router, publicProcedure } from "../trpc";
import { stories } from "@/server/db/schema";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

export const storyRouter = router({
  list: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.select().from(stories).orderBy(desc(stories.updatedAt));
  }),
  get: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.select().from(stories).where(eq(stories.id, input.id)).get();
    }),
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      return ctx.db.select().from(stories).where(eq(stories.slug, input.slug)).get();
    }),
  create: publicProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const id = crypto.randomUUID();
      const slug =
        slugify(input.title) +
        "-" +
        id.slice(0, 8);
      const now = new Date();
      await ctx.db.insert(stories).values({
        id,
        title: input.title,
        slug,
        description: input.description ?? null,
        createdAt: now,
        updatedAt: now,
      });
      return { id, slug };
    }),
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(1).optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const now = new Date();
      const updates: Partial<typeof stories.$inferInsert> = { updatedAt: now };
      if (input.title != null) updates.title = input.title;
      if (input.description !== undefined) updates.description = input.description;
      await ctx.db.update(stories).set(updates).where(eq(stories.id, input.id));
      return { id: input.id };
    }),
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(stories).where(eq(stories.id, input.id));
      return { id: input.id };
    }),
});
