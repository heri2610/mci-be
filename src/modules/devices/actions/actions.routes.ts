import { Router } from "express";
import { authenticate, requireRole } from "../../../middlewares/auth.middleware";
import { asyncHandler } from "../../../middlewares/async-handler";
import { clearAdminController, clearLogController, downloadAttendancesController, downloadEmployeesController, enrollFingerprintController, rebootController, uploadEmployeesController } from "./actions.controller";

const router = Router();
router.use(authenticate, requireRole("superadmin"));
router.post("/reboot", asyncHandler(rebootController));
router.post("/clear-log", asyncHandler(clearLogController));
router.post("/clear-admin", asyncHandler(clearAdminController));
router.post("/enroll-fingerprint", asyncHandler(enrollFingerprintController));
router.post("/upload-employees", asyncHandler(uploadEmployeesController));
router.post("/download-employees", asyncHandler(downloadEmployeesController));
router.post("/download-attendances", asyncHandler(downloadAttendancesController));
export default router;
