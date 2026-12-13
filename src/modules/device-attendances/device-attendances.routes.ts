import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { listDeviceAttendancesController } from "./device-attendances.controller";

const router = Router();
router.use(authenticate);
router.get("/", asyncHandler(listDeviceAttendancesController));

export default router;
