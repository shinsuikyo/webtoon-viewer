/**
 * Parses `ALLOWED_ORIGINS` (comma-separated) for Socket.IO and Fastify CORS.
 * Use `*` to allow any origin (dev only). Empty / unset defaults to local Next.js dev URLs.
 */
export function getAllowedOrigins(): string | string[] {
  const raw = process.env.ALLOWED_ORIGINS?.trim();
  if (raw === "*") return "*";
  if (!raw) {
    return ["http://localhost:3000", "http://127.0.0.1:3000"];
  }
  const list = raw.split(",").map((s) => s.trim()).filter(Boolean);
  if (list.length === 0) {
    return ["http://localhost:3000", "http://127.0.0.1:3000"];
  }
  return list.length === 1 ? list[0]! : list;
}
