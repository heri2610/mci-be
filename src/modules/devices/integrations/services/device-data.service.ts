import { Device } from "../../../../models/device.model";
import { DeviceAttendance } from "../../../../models/device-attendance.model";
import { DeviceErrorLog } from "../../../../models/device-error-log.model";
import { DeviceLog } from "../../../../models/device-log.model";
import { DeviceOperationLog } from "../../../../models/device-operation-log.model";
import { Employee } from "../../../../models/employee.model";
import { AttendancePhoto, AttendanceRecord, ErrorLog } from "../../../../shared/integrations/zkteco/zkteco.types";
import { ParsedOperationLog } from "../iclock.parser";
import { deviceEmployeeSyncService } from "./device-employee-sync.service";

export class DeviceDataService {
  async syncAttendanceRecords(device: Device, records: AttendanceRecord[]) {
    if (!records.length) return 0;
    const employeeMap = await deviceEmployeeSyncService.ensureEmployeesFromPins(records.map((record) => record.Pin), device);
    const rows = records.filter((record) => record.Pin && !Number.isNaN(new Date(record.Time).getTime())).map((record) => ({ deviceId: device.id, employeeId: employeeMap.get(record.Pin) ?? null, pin: record.Pin, attTime: new Date(record.Time), attStatus: Number(record.Status) || 0, verify: Number(record.Verify) || 0, workCode: record.Workcode || null, maskFlag: Number(record.Mask) || 0, temperature: Number(record.Temperature) || null }));
    if (rows.length) await DeviceAttendance.bulkCreate(rows, { ignoreDuplicates: true });
    return rows.length;
  }

  async syncOperationLogs(deviceId: number, deviceSn: string, logs: ParsedOperationLog[]) {
    if (!logs.length) return 0;
    const rows = [];
    for (const log of logs) {
      const whoPin = log.payload.pin ?? log.payload.who ?? null;
      const affectedPin = log.payload.targetpin ?? log.payload.affectedpin ?? null;
      const who = whoPin ? await this.employeeId(whoPin) : null;
      const affected = affectedPin ? await this.employeeId(affectedPin) : null;
      rows.push({ deviceId, deviceSn, operationType: log.type, description: log.payload.typedescription ?? log.payload.type ?? null, rawData: log.raw, whoPin, affectedPin, whoEmployeeId: who, affectedEmployeeId: affected, eventTime: new Date() });
    }
    await DeviceOperationLog.bulkCreate(rows);
    return rows.length;
  }

  async syncErrorLogs(deviceId: number, deviceSn: string, logs: ErrorLog[]) {
    if (!logs.length) return 0;
    await DeviceErrorLog.bulkCreate(logs.map((log) => ({ deviceId, deviceSn, errorCode: log.errcode ?? null, errorMessage: log.errmsg ?? null, dataOrigin: log.dataorigin ?? null, commandId: log.cmdid ?? null, additional: log.additional ?? null })));
    return logs.length;
  }

  async syncAttendancePhoto(deviceId: number, deviceSn: string, photo: AttendancePhoto) {
    await DeviceLog.create({ deviceId, deviceSn, content: `ATTPHOTO PIN=${photo.PIN ?? ""} SIZE=${photo.size ?? "0"}`, timestamp: new Date(), returnValue: photo.CMD ? "RECEIVED" : "EMPTY" });
  }

  private async employeeId(pin: string) {
    const employee = await Employee.findOne({ where: { employeeId: pin }, attributes: ["id"] });
    return employee?.id ?? null;
  }
}

export const deviceDataService = new DeviceDataService();
