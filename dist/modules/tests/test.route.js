import { Router } from "express";
import { testsController } from "./tests.controller";
import { createTestSchema } from "./tests.zod";
import { zodValidationFN } from "../../middlewares/zodValidation";
import { authMiddleware } from "../../middlewares/authMiddleware";
import { ROLE } from "../../generated/prisma/enums";
export const testsRouter = Router();
testsRouter.get("/", testsController.getTest);
testsRouter.get("/", testsController.getTest);
testsRouter.post("/", authMiddleware([ROLE.ADMIN]), zodValidationFN(createTestSchema), testsController.createTest);
testsRouter.patch("/:id", authMiddleware([ROLE.ADMIN]), zodValidationFN(createTestSchema), testsController.updateTest);
testsRouter.delete("/:id", authMiddleware([ROLE.ADMIN]), testsController.deleteTrestByID);
//# sourceMappingURL=test.route.js.map