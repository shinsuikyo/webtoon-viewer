import { io, type Socket } from "socket.io-client";

const SOCKET_URL =
  typeof process.env.NEXT_PUBLIC_SOCKET_URL === "string" &&
  process.env.NEXT_PUBLIC_SOCKET_URL.length > 0
    ? process.env.NEXT_PUBLIC_SOCKET_URL
    : "http://localhost:3001";

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  if (typeof window === "undefined") return null;
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
    });
  }
  return socket;
}

export function getSocketUrl(): string {
  return SOCKET_URL;
}
