import { router } from "./trpc";
import { storyRouter } from "./routers/story";
import { arcRouter } from "./routers/arc";
import { chapterRouter } from "./routers/chapter";
import { characterRouter } from "./routers/character";
import { panelRouter } from "./routers/panel";

export const appRouter = router({
  story: storyRouter,
  arc: arcRouter,
  chapter: chapterRouter,
  character: characterRouter,
  panel: panelRouter,
});

export type AppRouter = typeof appRouter;
