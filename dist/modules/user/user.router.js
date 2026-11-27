import { Router } from "express";
import { userController } from "./user.controller";
import { authMiddleware } from "../../middlewares/authMiddleware";
export const userRouter = Router();
userRouter.get("/", authMiddleware([]), userController.userInfo);
//# sourceMappingURL=user.router.js.map