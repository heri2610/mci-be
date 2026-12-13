import { Op } from "sequelize";
import { AuthContext, getAreaScope } from "../../middlewares/auth.middleware";
import { Area } from "../../models/area.model";
import { Device } from "../../models/device.model";
import { DeviceAttendance } from "../../models/device-attendance.model";
import { Employee } from "../../models/employee.model";
import { ApiError } from "../../utils/api-error";
import { ListDeviceAttendancesInput } from "./device-attendances.validation";

function pagination(page: number, limit: number, total: number) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

export class DeviceAttendancesService {
  async list(auth: AuthContext | undefined, input: ListDeviceAttendancesInput) {
    const scope = getAreaScope(auth);
    if (!scope.unrestricted && scope.areaIds.length === 0) {
      return { items: [], pagination: pagination(input.page, input.limit, 0) };
    }
    if (input.areaId !== undefined && !scope.unrestricted && !scope.areaIds.includes(input.areaId)) {
      throw new ApiError(403, "You do not have access to this area");
    }

    const areaWhere = input.areaId !== undefined
      ? { id: input.areaId }
      : scope.unrestricted
        ? undefined
        : { id: scope.areaIds };
    const where = {
      ...(input.employeeId !== undefined ? { employeeId: input.employeeId } : {}),
      ...(input.from || input.to
        ? { attTime: { ...(input.from ? { [Op.gte]: input.from } : {}), ...(input.to ? { [Op.lte]: input.to } : {}) } }
        : {}),
    };
    const result = await DeviceAttendance.findAndCountAll({
      where,
      include: [
        {
          model: Device,
          required: Boolean(areaWhere),
          include: [{ model: Area, required: Boolean(areaWhere), ...(areaWhere ? { where: areaWhere } : {}) }],
        },
        { model: Employee, required: false },
      ],
      distinct: true,
      order: [["attTime", "DESC"], ["id", "DESC"]],
      limit: input.limit,
      offset: (input.page - 1) * input.limit,
    });

    return {
      items: result.rows.map((attendance) => ({
        id: attendance.id,
        pin: attendance.pin,
        attTime: attendance.attTime,
        attStatus: attendance.attStatus,
        verify: attendance.verify,
        workCode: attendance.workCode,
        maskFlag: attendance.maskFlag,
        temperature: attendance.temperature,
        device: attendance.device
          ? {
              id: attendance.device.id,
              deviceSn: attendance.device.deviceSn,
              deviceName: attendance.device.deviceName,
              area: attendance.device.area
                ? { id: attendance.device.area.id, code: attendance.device.area.code, name: attendance.device.area.name }
                : null,
            }
          : null,
        employee: attendance.employee
          ? {
              id: attendance.employee.id,
              employeeId: attendance.employee.employeeId,
              name: attendance.employee.name,
              nik: attendance.employee.nik,
            }
          : null,
      })),
      pagination: pagination(input.page, input.limit, result.count),
    };
  }
}

export const deviceAttendancesService = new DeviceAttendancesService();
