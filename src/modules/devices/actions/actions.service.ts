import { Op } from "sequelize";
import { Device } from "../../../models/device.model";
import { DeviceCommand } from "../../../models/device-command.model";
import { Employee } from "../../../models/employee.model";
import { EmployeeAreaMapping } from "../../../models/employee-area-mapping.model";
import { ApiError } from "../../../utils/api-error";
import { zkCommands } from "../../../shared/integrations/zkteco/zkteco.command";
import { DeviceActionInput, DownloadAttendancesInput, EnrollFingerprintInput } from "./actions.validation";

export class DeviceActionsService {
  async reboot(input: DeviceActionInput) { return this.command(input.deviceId, zkCommands.control.reboot()); }
  async clearLog(input: DeviceActionInput) { return this.command(input.deviceId, zkCommands.control.clearLog()); }
  async clearAdmin(input: DeviceActionInput) { return this.command(input.deviceId, zkCommands.control.clearAdmin()); }
  async downloadEmployees(input: DeviceActionInput) { return this.command(input.deviceId, `DATA QUERY USERINFO`); }
  async downloadAttendances(input: DownloadAttendancesInput) {
    let pin: string | undefined;
    if (input.employeeId) { const employee = await Employee.findByPk(input.employeeId); if (!employee) throw new ApiError(404, "Employee not found"); pin = employee.employeeId; }
    return this.command(input.deviceId, zkCommands.query.attLog({ PIN: pin, StartTime: input.startDate, EndTime: input.endDate }));
  }
  async enrollFingerprint(input: EnrollFingerprintInput) {
    const employee = await Employee.findByPk(input.employeeId); if (!employee) throw new ApiError(404, "Employee not found");
    return this.command(input.deviceId, zkCommands.remoteEnrollment.fingerprint({ PIN: employee.employeeId, FID: input.fid, RETRY: 3, OVERWRITE: 1 }));
  }
  async uploadEmployees(input: DeviceActionInput) {
    const device = await this.getDevice(input.deviceId); if (!device.areaId) throw new ApiError(400, "Device has not been assigned an area");
    const mappings = await EmployeeAreaMapping.findAll({ where: { areaId: device.areaId }, attributes: ["employeeId"] });
    const employees = await Employee.findAll({ where: { id: { [Op.in]: mappings.map((mapping) => mapping.employeeId) } } });
    if (!employees.length) throw new ApiError(404, "No employees found for this device area");
    const commands = await DeviceCommand.bulkCreate(employees.map((employee) => ({ deviceId: device.id, deviceSn: device.deviceSn, cmd: zkCommands.user.update({ PIN: employee.employeeId, Name: employee.name, Pri: employee.devPrivilege }) })));
    return { commandIds: commands.map((command) => command.id), totalCommands: commands.length, deviceId: device.id };
  }
  private async command(deviceId: number, cmd: string) { const device = await this.getDevice(deviceId); const command = await DeviceCommand.create({ deviceId: device.id, deviceSn: device.deviceSn, cmd }); return { commandId: command.id, deviceId: device.id, status: command.status }; }
  private async getDevice(deviceId: number) { const device = await Device.findByPk(deviceId); if (!device) throw new ApiError(404, "Device not found"); if (!device.isRegistered) throw new ApiError(400, "Device is not registered"); return device; }
}
export const deviceActionsService = new DeviceActionsService();
