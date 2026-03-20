# Webtoon Viewer

Next.js app for reading webtoon-style vertical panels, organizing stories/arcs/chapters, collaborative script editing (TipTap + Yjs + Hocuspocus), comments (local storage), presence (Socket.IO), and whiteboards (tldraw sync). Data is stored in **SQLite** via Drizzle; optional **Typesense** is used for search indexing (sync script only—no in-app search UI yet).

## Requirements

- **Node.js** 20+
- **pnpm** 9+ (`corepack enable && corepack prepare pnpm@9.15.0 --activate`)
- **Docker** (optional, for Typesense via `scripts/startup.sh`)

## Install

```bash
pnpm install
```

Copy [`.env.example`](.env.example) to `.env.local` and fill in values (UploadThing keys are required for image uploads).

## Environment variables

See [`.env.example`](.env.example) for all variables. Highlights:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | SQLite URL, e.g. `file:./data/local.db` |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.IO server URL (presence) |
| `NEXT_PUBLIC_COLLAB_WS_URL` | Hocuspocus WebSocket URL (script collaboration) |
| `NEXT_PUBLIC_TLDRAW_WS_URL` | tldraw sync WebSocket URL |
| `UPLOADTHING_*` | [UploadThing](https://uploadthing.com) app credentials |
| `TYPESENSE_*` | Typesense host/port/key (for `pnpm typesense:sync`) |
| `ALLOWED_ORIGINS` | Comma-separated origins for Socket.IO and tldraw sync. Use `*` for any origin (dev only). Defaults to `http://localhost:3000` and `http://127.0.0.1:3000` if unset. |

## Development

**Next.js only** (API + UI; no realtime features):

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

**Full stack** (Next + Socket.IO + Hocuspocus + tldraw sync + Typesense):

```bash
pnpm startup
```

This starts Typesense with Docker, runs `pnpm typesense:sync`, then `pnpm dev:all` (concurrent Next, socket, collab, tldraw).

### Ports (defaults)

| Service | Port | Env override |
|---------|------|----------------|
| Next.js | 3000 | — |
| Socket.IO | 3001 | `SOCKET_PORT` |
| Hocuspocus | 1234 | `COLLAB_PORT` |
| tldraw sync | 5858 | `TLDRAW_PORT` |
| Typesense | 8108 | `TYPESENSE_PORT` |

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Next.js dev server |
| `pnpm build` / `pnpm start` | Production build and serve |
| `pnpm lint` | ESLint |
| `pnpm db:generate` / `pnpm db:push` | Drizzle migrations / push schema |
| `pnpm socket` | Socket.IO presence server only |
| `pnpm collab` | Hocuspocus server only |
| `pnpm tldraw-server` | tldraw sync server only |
| `pnpm typesense:sync` | Index SQLite data into Typesense |
| `pnpm startup` | Docker Typesense + sync + `dev:all` |

## Deployment notes

- The app expects **UploadThing**-hosted image URLs; `next.config.ts` allows `utfs.io` for `next/image`.
- **Auxiliary servers** (socket, collab, tldraw) must run alongside Next in production (separate processes or containers). Set public URLs via `NEXT_PUBLIC_*` and restrict access with **`ALLOWED_ORIGINS`** on those servers.
- **Phase 2 (security):** tRPC mutations and UploadThing uploads are currently unauthenticated. Socket.IO and tldraw sync already read **`ALLOWED_ORIGINS`** (see [`src/lib/cors-origins.ts`](src/lib/cors-origins.ts)). Still add a session (e.g. Better Auth, Clerk, Auth.js), wire `createTRPCContext`, split public vs protected procedures, replace the UploadThing middleware stub in [`src/app/api/uploadthing/core.ts`](src/app/api/uploadthing/core.ts), and lock down Hocuspocus (tokens / private network) before exposing to the internet.

## License

Private project (see repository).
