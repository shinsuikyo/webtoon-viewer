import { Server } from "@hocuspocus/server";

const port = Number(process.env.COLLAB_PORT) || 1234;

const server = new Server({ port });

server.listen(port, () => {
  console.log(`Hocuspocus collab server listening on port ${port}`);
});
