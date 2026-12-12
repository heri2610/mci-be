import { Router } from "express";
import { authenticate, requireRole } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { attendanceHistoryController, enqueueAttendanceController, listAttendancesController, listQueueController, processQueueController } from "./sunfish.controller";

const router = Router();
router.use(authenticate);
router.get("/attendance", asyncHandler(listAttendancesController));
router.get("/attendance/:id/history", asyncHandler(attendanceHistoryController));
router.get("/attendance/queue", asyncHandler(listQueueController));
router.post("/attendance/queue", asyncHandler(enqueueAttendanceController));
router.post("/attendance/process", requireRole("superadmin"), asyncHandler(processQueueController));

export default router;
