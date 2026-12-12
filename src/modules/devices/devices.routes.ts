import { Router } from "express";
import { authenticate, requireRole } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { deleteDeviceController, getDeviceCommandsController, getDeviceController, getDeviceErrorLogsController, getDeviceLogsController, getDeviceOperationLogsController, getDeviceStampController, getDeviceTemplatesController, listDevicesController, updateDeviceController } from "./devices.controller";

const router = Router();
router.use(authenticate);
router.get("/", asyncHandler(listDevicesController));
router.get("/:id", asyncHandler(getDeviceController));
router.patch("/:id", requireRole("superadmin"), asyncHandler(updateDeviceController));
router.delete("/:id", requireRole("superadmin"), asyncHandler(deleteDeviceController));
router.get("/:id/logs", asyncHandler(getDeviceLogsController));
router.get("/:id/commands", asyncHandler(getDeviceCommandsController));
router.get("/:id/error-logs", asyncHandler(getDeviceErrorLogsController));
router.get("/:id/operation-logs", asyncHandler(getDeviceOperationLogsController));
router.get("/:id/templates", asyncHandler(getDeviceTemplatesController));
router.get("/:id/stamp", asyncHandler(getDeviceStampController));
export default router;
