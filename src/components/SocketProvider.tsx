"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Socket } from "socket.io-client";
import { getSocket } from "@/lib/socket";

const SocketContext = createContext<Socket | null>(null);

export function useSocket(): Socket | null {
  return useContext(SocketContext);
}

type SocketProviderProps = {
  children: ReactNode;
};

export function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const s = getSocket();
    // Defer socket to after mount so SSR/hydration both see null first.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional hydration match for Socket context
    setSocket(s);
    return () => {
      // Don’t disconnect globally; other components might still use it
    };
  }, []);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

export function useStoryPresence(storyId: string | null) {
  const socket = useSocket();
  const [viewers, setViewers] = useState<{ displayName: string; guestId: string }[]>([]);

  const join = useCallback(() => {
    if (!socket || !storyId) return;
    socket.emit("join:story", storyId);
  }, [socket, storyId]);

  const leave = useCallback(() => {
    if (!socket || !storyId) return;
    socket.emit("leave:story", storyId);
  }, [socket, storyId]);

  useEffect(() => {
    if (!socket || !storyId) return;
    join();
    return () => leave();
  }, [socket, storyId, join, leave]);

  useEffect(() => {
    if (!socket || !storyId) return;
    const onJoined = (data: { room: string; displayName: string; guestId: string }) => {
      if (data.room === `story:${storyId}`) {
        setViewers((prev) => [...prev.filter((v) => v.guestId !== data.guestId), { displayName: data.displayName, guestId: data.guestId }]);
      }
    };
    const onLeft = (data: { room: string; guestId: string }) => {
      if (data.room === `story:${storyId}`) {
        setViewers((prev) => prev.filter((v) => v.guestId !== data.guestId));
      }
    };
    socket.on("presence:joined", onJoined);
    socket.on("presence:left", onLeft);
    return () => {
      socket.off("presence:joined", onJoined);
      socket.off("presence:left", onLeft);
    };
  }, [socket, storyId]);

  return { viewers };
}

export function useChapterPresence(chapterId: string | null) {
  const socket = useSocket();
  const [editors, setEditors] = useState<{ displayName: string; guestId: string }[]>([]);

  const join = useCallback(() => {
    if (!socket || !chapterId) return;
    socket.emit("join:chapter", chapterId);
  }, [socket, chapterId]);

  const leave = useCallback(() => {
    if (!socket || !chapterId) return;
    socket.emit("leave:chapter", chapterId);
  }, [socket, chapterId]);

  useEffect(() => {
    if (!socket || !chapterId) return;
    join();
    return () => leave();
  }, [socket, chapterId, join, leave]);

  useEffect(() => {
    if (!socket || !chapterId) return;
    const onJoined = (data: { room: string; displayName: string; guestId: string }) => {
      if (data.room === `chapter:${chapterId}`) {
        setEditors((prev) => [...prev.filter((e) => e.guestId !== data.guestId), { displayName: data.displayName, guestId: data.guestId }]);
      }
    };
    const onLeft = (data: { room: string; guestId: string }) => {
      if (data.room === `chapter:${chapterId}`) {
        setEditors((prev) => prev.filter((e) => e.guestId !== data.guestId));
      }
    };
    socket.on("presence:joined", onJoined);
    socket.on("presence:left", onLeft);
    return () => {
      socket.off("presence:joined", onJoined);
      socket.off("presence:left", onLeft);
    };
  }, [socket, chapterId]);

  return { editors };
}
