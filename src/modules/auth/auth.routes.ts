import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { loginController, logoutController, meController } from "./auth.controller";

const router = Router();

router.post("/login", asyncHandler(loginController));
router.get("/me", authenticate, asyncHandler(meController));
router.post("/logout", logoutController);

export default router;
