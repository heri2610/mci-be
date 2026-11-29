import { RequestHandler, Router } from "express";
import { authenticate, requireRole } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { createUserController, deleteUserController, getUserController, listUsersController, updateUserController } from "./users.controller";

const router = Router();
const superadminOnly: RequestHandler[] = [authenticate, requireRole("superadmin")];

router.get("/", superadminOnly, asyncHandler(listUsersController));
router.get("/:id", superadminOnly, asyncHandler(getUserController));
router.post("/", superadminOnly, asyncHandler(createUserController));
router.patch("/:id", superadminOnly, asyncHandler(updateUserController));
router.delete("/:id", superadminOnly, asyncHandler(deleteUserController));

export default router;
