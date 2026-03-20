import { initTRPC } from "@trpc/server";
import superjson from "superjson";
import { db } from "@/server/db";

export type Context = Awaited<ReturnType<typeof createTRPCContext>>;

export const createTRPCContext = async () => {
  return {
    db,
    // Phase 2: add session/user from cookies/headers when you integrate auth.
  };
};

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
