import cors from "@fastify/cors";
import websocketPlugin from "@fastify/websocket";
import fastify from "fastify";
import { getAllowedOrigins } from "../lib/cors-origins";
import type { RawData } from "ws";
import {
  NodeSqliteWrapper,
  SQLiteSyncStorage,
  TLSocketRoom,
} from "@tldraw/sync-core";
import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import { join } from "path";

const PORT = Number(process.env.TLDRAW_PORT) || 5858;
const DIR = "./.tldraw-rooms";
mkdirSync(DIR, { recursive: true });

function sanitizeRoomId(roomId: string): string {
  return roomId.replace(/[^a-zA-Z0-9_-]/g, "_");
}

/* eslint-disable @typescript-eslint/no-explicit-any -- TLSocketRoom document shape is internal to tldraw */
const rooms = new Map<string, TLSocketRoom<any, void>>();

function makeOrLoadRoom(roomId: string): TLSocketRoom<any, void> {
  roomId = sanitizeRoomId(roomId);

  const existing = rooms.get(roomId);
  if (existing && !existing.isClosed()) return existing;

  console.log("loading room", roomId);
  const db = new Database(join(DIR, `${roomId}.db`));
  const sql = new NodeSqliteWrapper(db);
  const storage = new SQLiteSyncStorage({ sql });

  const room = new TLSocketRoom({
    storage,
    onSessionRemoved(room, args) {
      console.log("client disconnected", args.sessionId, roomId);
      if (args.numSessionsRemaining === 0) {
        console.log("closing room", roomId);
        room.close();
        db.close();
        rooms.delete(roomId);
      }
    },
  });

  rooms.set(roomId, room);
  return room;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const app = fastify();
app.register(websocketPlugin);
app.register(cors, { origin: getAllowedOrigins() });

type ConnectParams = { roomId: string };
type ConnectQuery = { sessionId?: string };

app.register(async (app) => {
  app.get("/connect/:roomId", { websocket: true }, async (socket, req) => {
    const roomId = (req.params as ConnectParams).roomId;
    const sessionId = (req.query as ConnectQuery).sessionId;

    const caughtMessages: RawData[] = [];
    const collectMessagesListener = (message: RawData) => {
      caughtMessages.push(message);
    };
    socket.on("message", collectMessagesListener);

    const room = makeOrLoadRoom(roomId);
    room.handleSocketConnect({ sessionId: sessionId ?? "", socket });

    socket.off("message", collectMessagesListener);
    for (const message of caughtMessages) {
      socket.emit("message", message);
    }
  });
});

app.listen({ port: PORT }, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`tldraw sync server listening on port ${PORT}`);
});
