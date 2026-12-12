import { Op, WhereOptions } from "sequelize";
import { getAreaScope, AuthContext } from "../../middlewares/auth.middleware";
import { Area } from "../../models/area.model";
import { Device } from "../../models/device.model";
import { DeviceCommand } from "../../models/device-command.model";
import { DeviceErrorLog } from "../../models/device-error-log.model";
import { DeviceEmployeeTemplate } from "../../models/device-employee-template.model";
import { DeviceLog } from "../../models/device-log.model";
import { DeviceOperationLog } from "../../models/device-operation-log.model";
import { DeviceStamp } from "../../models/device-stamp.model";
import { ApiError } from "../../utils/api-error";
import { UpdateDeviceInput } from "./devices.validation";

function pagination(page: number, limit: number, total: number) { return { page, limit, total, totalPages: Math.ceil(total / limit) }; }
function serialize(device: Device) {
  return { id: device.id, deviceName: device.deviceName, deviceSn: device.deviceSn, deviceIp: device.deviceIp, isRegistered: device.isRegistered, isAttendance: device.isAttendance, heartbeat: device.heartbeat, lastHeartbeat: device.lastHeartbeat, timezone: device.timezone, firmwareVersion: device.firmwareVersion, totalEnrolledUser: device.totalEnrolledUser, totalEnrolledFingerprint: device.totalEnrolledFingerprint, totalAttendanceRecord: device.totalAttendanceRecord, totalEnrolledFace: device.totalEnrolledFace, area: device.area ? { id: device.area.id, code: device.area.code, name: device.area.name } : null };
}

export class DeviceService {
  async list(auth: AuthContext | undefined, page: number, limit: number, search?: string, areaId?: number, isRegistered?: boolean, isAttendance?: boolean) {
    const scope = getAreaScope(auth);
    if (!scope.unrestricted && scope.areaIds.length === 0) return { items: [], pagination: pagination(page, limit, 0) };
    const where: any = {};
    if (search) where[Op.or] = [{ deviceName: { [Op.like]: `%${search}%` } }, { deviceSn: { [Op.like]: `%${search}%` } }, { deviceIp: { [Op.like]: `%${search}%` } }];
    if (isRegistered !== undefined) where.isRegistered = isRegistered;
    if (isAttendance !== undefined) where.isAttendance = isAttendance;
    const areaWhere = areaId ? { id: areaId } : scope.unrestricted ? undefined : { id: scope.areaIds };
    if (areaId && !scope.unrestricted && !scope.areaIds.includes(areaId)) throw new ApiError(403, "You do not have access to this area");
    const result = await Device.findAndCountAll({ where, include: [{ model: Area, required: Boolean(areaWhere), where: areaWhere }], distinct: true, limit, offset: (page - 1) * limit, order: [["id", "DESC"]] });
    return { items: result.rows.map(serialize), pagination: pagination(page, limit, result.count) };
  }

  async get(auth: AuthContext | undefined, id: number) { const device = await this.findInScope(auth, id); return serialize(device); }

  async update(auth: AuthContext | undefined, id: number, input: UpdateDeviceInput) {
    const device = await this.findInScope(auth, id);
    if (input.areaId !== undefined && input.areaId !== null) {
      if (!(await Area.findByPk(input.areaId))) throw new ApiError(400, "Area does not exist");
      const scope = getAreaScope(auth); if (!scope.unrestricted && !scope.areaIds.includes(input.areaId)) throw new ApiError(403, "You do not have access to this area");
    }
    await device.update(input);
    return serialize(device);
  }

  async remove(auth: AuthContext | undefined, id: number) { const device = await this.findInScope(auth, id); await device.destroy(); }

  async logs(auth: AuthContext | undefined, id: number, page: number, limit: number, search?: string) { await this.findInScope(auth, id); const where: any = { deviceId: id }; if (search) where[Op.or] = [{ content: { [Op.like]: `%${search}%` } }, { deviceSn: { [Op.like]: `%${search}%` } }, { returnValue: { [Op.like]: `%${search}%` } }]; const result = await DeviceLog.findAndCountAll({ where, limit, offset: (page - 1) * limit, order: [["timestamp", "DESC"]] }); return { items: result.rows, pagination: pagination(page, limit, result.count) }; }
  async commands(auth: AuthContext | undefined, id: number, page: number, limit: number, search?: string) { await this.findInScope(auth, id); const where: any = { deviceId: id }; if (search) where[Op.or] = [{ cmd: { [Op.like]: `%${search}%` } }, { status: { [Op.like]: `%${search}%` } }, { reply: { [Op.like]: `%${search}%` } }]; const result = await DeviceCommand.findAndCountAll({ where, limit, offset: (page - 1) * limit, order: [["id", "DESC"]] }); return { items: result.rows, pagination: pagination(page, limit, result.count) }; }
  async errorLogs(auth: AuthContext | undefined, id: number, page: number, limit: number, search?: string) { await this.findInScope(auth, id); const where: any = { deviceId: id }; if (search) where[Op.or] = [{ errorCode: { [Op.like]: `%${search}%` } }, { errorMessage: { [Op.like]: `%${search}%` } }, { description: { [Op.like]: `%${search}%` } }]; const result = await DeviceErrorLog.findAndCountAll({ where, limit, offset: (page - 1) * limit, order: [["id", "DESC"]] }); return { items: result.rows, pagination: pagination(page, limit, result.count) }; }
  async operationLogs(auth: AuthContext | undefined, id: number, page: number, limit: number, search?: string) { await this.findInScope(auth, id); const where: any = { deviceId: id }; if (search) where[Op.or] = [{ operationType: { [Op.like]: `%${search}%` } }, { description: { [Op.like]: `%${search}%` } }]; const result = await DeviceOperationLog.findAndCountAll({ where, limit, offset: (page - 1) * limit, order: [["id", "DESC"]] }); return { items: result.rows, pagination: pagination(page, limit, result.count) }; }
  async templates(auth: AuthContext | undefined, id: number, page: number, limit: number, search?: string) { await this.findInScope(auth, id); const where: any = { deviceId: id }; if (search) where[Op.or] = [{ templateType: { [Op.like]: `%${search}%` } }, { pin: { [Op.like]: `%${search}%` } }]; const result = await DeviceEmployeeTemplate.findAndCountAll({ where, limit, offset: (page - 1) * limit, order: [["id", "DESC"]] }); return { items: result.rows, pagination: pagination(page, limit, result.count) }; }
  async stamp(auth: AuthContext | undefined, id: number) { await this.findInScope(auth, id); const stamp = await DeviceStamp.findOne({ where: { deviceId: id } }); if (!stamp) throw new ApiError(404, "Device stamp not found"); return stamp; }

  private async findInScope(auth: AuthContext | undefined, id: number) { const scope = getAreaScope(auth); const include = scope.unrestricted ? [{ model: Area }] : [{ model: Area, where: { id: scope.areaIds }, required: true }]; const device = await Device.findByPk(id, { include }); if (!device) throw new ApiError(404, "Device not found"); return device; }
}
export const deviceService = new DeviceService();
