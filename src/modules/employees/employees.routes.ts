import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { createEmployeeController, deleteEmployeeController, getEmployeeController, listEmployeesController, lookupEmployeesController, updateEmployeeController } from "./employees.controller";

const router = Router();
router.use(authenticate);
router.get("/", asyncHandler(listEmployeesController));
router.get("/lookup", asyncHandler(lookupEmployeesController));
router.get("/:id", asyncHandler(getEmployeeController));
router.post("/", asyncHandler(createEmployeeController));
router.patch("/:id", asyncHandler(updateEmployeeController));
router.delete("/:id", asyncHandler(deleteEmployeeController));

export default router;
