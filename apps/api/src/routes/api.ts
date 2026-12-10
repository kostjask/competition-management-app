import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import { createAuthMiddleware } from "../middleware/auth";
import { authRouter } from "./auth";
import { invitationsRouter } from "./invitations";
import { eventsRouter } from "./events";
import { studioRegistrationsRouter } from "./studio-registrations";
import { staffRouter } from "./staff";
import { judgesRouter } from "./judges";
import { categoriesRouter } from "./categories";
import { formatsRouter } from "./formats";
import { ageGroupsRouter } from "./age-groups";
import { studiosRouter } from "./studios";
import { dancersRouter } from "./dancers";
import { imagesRouter } from "./images";
import { performancesRouter } from "./performances";
import { entryWorkflowRouter } from "./entry-workflow";
import { musicRouter } from "./music";
import { scheduleRouter } from "./schedule";
import { scoringRouter } from "./scoring";
import { resultsRouter } from "./results";
import { contentRouter } from "./content";
import { publicContentRouter } from "./public-content";
import type { RecoveryDelivery } from "../services/authRecovery";

export function apiRouter(prisma: PrismaClient, recoveryDelivery?: RecoveryDelivery) {
  const router = Router();
  const authenticate = createAuthMiddleware(prisma);
  router.use("/public", publicContentRouter(prisma));
  router.use("/content", authenticate, contentRouter(prisma));

  // These routers attach authentication to their protected operations explicitly.
  router.use("/auth", authRouter(prisma, authenticate, recoveryDelivery));
  router.use("/invitations", invitationsRouter(prisma, authenticate));

  // Every operation in these resource routers requires authentication.
  router.use(
    "/events",
    authenticate,
    eventsRouter(prisma),
    studioRegistrationsRouter(prisma),
    dancersRouter(prisma),
    judgesRouter(prisma),
    staffRouter(prisma),
    categoriesRouter(prisma),
    formatsRouter(prisma),
    ageGroupsRouter(prisma),
    performancesRouter(prisma),
    entryWorkflowRouter(prisma),
    musicRouter(prisma),
    scheduleRouter(prisma),
    scoringRouter(prisma),
    resultsRouter(prisma),
  );
  router.use("/studios", authenticate, studiosRouter(prisma));
  router.use("/images", authenticate, imagesRouter(prisma));

  // users.ts is empty; user management remains deferred.
  return router;
}
