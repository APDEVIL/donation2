import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";
import { authRouter }         from "./routers/auth";
import { donationRouter }     from "./routers/donation";
import { distributionRouter } from "./routers/distribution";
import { achievementRouter }  from "./routers/achievement";
import { userRouter }         from "./routers/user";
import { notificationRouter } from "./routers/notification";
import { uploadRouter }       from "./routers/upload";

export const appRouter = createTRPCRouter({
  auth:         authRouter,
  donation:     donationRouter,
  distribution: distributionRouter,
  achievement:  achievementRouter,
  user:         userRouter,
  notification: notificationRouter,
  upload:       uploadRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);