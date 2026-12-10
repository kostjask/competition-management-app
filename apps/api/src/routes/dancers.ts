import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import { DancersController } from "../controllers/DancersController";
import { asyncHandler } from "../errors/handler";

// Authentication is applied once at the /events mount.
export function dancersRouter(prisma: PrismaClient) {
  const router = Router();
  const controller = new DancersController(prisma);
  const roster = "/:eventId/studios/:studioId/dancers";
  router.get(roster, asyncHandler((req, res) => controller.list(req, res)));
  router.post(roster, asyncHandler((req, res) => controller.create(req, res)));
  router.get(roster + "/:dancerId", asyncHandler((req, res) => controller.getById(req, res)));
  router.patch(roster + "/:dancerId", asyncHandler((req, res) => controller.update(req, res)));
  router.delete(roster + "/:dancerId", asyncHandler((req, res) => controller.delete(req, res)));
  return router;
}
