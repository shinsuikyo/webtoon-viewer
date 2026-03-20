import { createServer } from "http";
import { Server } from "socket.io";
import { getAllowedOrigins } from "../lib/cors-origins";

const port = Number(process.env.SOCKET_PORT) || 3001;

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: getAllowedOrigins() },
});

io.on("connection", (socket) => {
  const displayName = (socket.handshake.query.displayName as string) || "Guest";
  const guestId = (socket.handshake.query.guestId as string) || socket.id;

  socket.on("join:story", (storyId: string) => {
    const room = `story:${storyId}`;
    socket.join(room);
    socket.to(room).emit("presence:joined", { room, displayName, guestId });
  });

  socket.on("leave:story", (storyId: string) => {
    const room = `story:${storyId}`;
    socket.to(room).emit("presence:left", { room, guestId });
    socket.leave(room);
  });

  socket.on("join:chapter", (chapterId: string) => {
    const room = `chapter:${chapterId}`;
    socket.join(room);
    socket.to(room).emit("presence:joined", { room, displayName, guestId });
  });

  socket.on("leave:chapter", (chapterId: string) => {
    const room = `chapter:${chapterId}`;
    socket.to(room).emit("presence:left", { room, guestId });
    socket.leave(room);
  });

  socket.on("disconnect", () => {
    // Rooms are left automatically on disconnect
  });
});

httpServer.listen(port, () => {
  console.log(`Socket.IO server listening on port ${port}`);
});
