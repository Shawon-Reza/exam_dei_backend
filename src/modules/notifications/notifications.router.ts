import { Router } from "express";
import { ROLE } from "../../generated/prisma/enums";
import { authMiddleware } from "../../middlewares/authMiddleware";
import { notificationsController } from "./notifications.controller";

export const notificationsRouter = Router();

notificationsRouter.use(authMiddleware([]));
notificationsRouter.get("/", notificationsController.getFeed);
notificationsRouter.get("/preferences", notificationsController.getPreferences);
notificationsRouter.patch("/preferences", notificationsController.updatePreferences);
notificationsRouter.patch("/read-all", notificationsController.markAllRead);
notificationsRouter.patch("/:id/read", notificationsController.markRead);
notificationsRouter.post(
    "/admin/broadcast",
    authMiddleware([ROLE.ADMIN]),
    notificationsController.broadcast,
);
