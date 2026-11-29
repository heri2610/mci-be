import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware";
import { asyncHandler } from "../../middlewares/async-handler";
import { Area } from "../../models/area.model";
import { Department } from "../../models/department.model";
import { Employee } from "../../models/employee.model";
import { getAreaScope } from "../../middlewares/auth.middleware";

const router = Router();

router.get(
  "/summary",
  authenticate,
  asyncHandler(async (request, response) => {
    const scope = getAreaScope(request.auth);
    const areaWhere = scope.unrestricted ? undefined : { id: scope.areaIds };
    const areaCount = await Area.count({ where: areaWhere });
    const employeeCount = scope.unrestricted
      ? await Employee.count()
      : scope.areaIds.length === 0
        ? 0
        : await Employee.count({
            distinct: true,
            col: "id",
            include: [{ model: Area, through: { attributes: [] }, where: { id: scope.areaIds }, required: true }],
          });
    const departmentCount = scope.unrestricted ? await Department.count() : null;

    response.json({
      success: true,
      data: { areaCount, employeeCount, departmentCount },
    });
  }),
);

export default router;
