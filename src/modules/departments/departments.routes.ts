import { RequestHandler, Router } from "express";
import { authenticate, requireRole } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { createDepartmentController, deleteDepartmentController, getDepartmentController, listDepartmentsController, updateDepartmentController } from "./departments.controller";

const router = Router();
const superadminOnly: RequestHandler[] = [authenticate, requireRole("superadmin")];

router.get("/", authenticate, asyncHandler(listDepartmentsController));
router.get("/:id", authenticate, asyncHandler(getDepartmentController));
router.post("/", superadminOnly, asyncHandler(createDepartmentController));
router.patch("/:id", superadminOnly, asyncHandler(updateDepartmentController));
router.delete("/:id", superadminOnly, asyncHandler(deleteDepartmentController));

export default router;
