import { Router } from "express";
import { authenticate, requireRole } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { createAreaController, deleteAreaController, getAreaController, listAreasController, lookupAreasController, updateAreaController } from "./areas.controller";

const router = Router();
router.get("/", authenticate, asyncHandler(listAreasController));
router.get("/lookup", authenticate, asyncHandler(lookupAreasController));
router.get("/:id", authenticate, asyncHandler(getAreaController));
router.post("/", authenticate, requireRole("superadmin"), asyncHandler(createAreaController));
router.patch("/:id", authenticate, requireRole("superadmin"), asyncHandler(updateAreaController));
router.delete("/:id", authenticate, requireRole("superadmin"), asyncHandler(deleteAreaController));

export default router;
