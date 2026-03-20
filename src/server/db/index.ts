import { mkdirSync, existsSync } from "fs";
import { dirname, resolve } from "path";
import { createClient } from "@libsql/client/node";
import { drizzle } from "drizzle-orm/libsql/node";
import * as schema from "./schema";

const raw = process.env.DATABASE_URL?.replace(/^file:/, "") ?? "data/local.db";
const dbPath = resolve(process.cwd(), raw);
const dir = dirname(dbPath);
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const url = process.env.DATABASE_URL ?? `file:${dbPath}`;

declare global {
  var __db: ReturnType<typeof drizzle> | undefined;
}

function getDb() {
  if (global.__db) return global.__db;
  const client = createClient({ url });
  global.__db = drizzle(client, { schema });
  return global.__db;
}

export const db = getDb();
export type Db = typeof db;
