import { Transaction } from "sequelize";
import sequelize from "../../../../config/database";
import { Device } from "../../../../models/device.model";
import { DeviceEmployeeTemplate } from "../../../../models/device-employee-template.model";
import { Employee, DEVICE_PRIVILEGES, DevicePrivilege } from "../../../../models/employee.model";
import { EmployeeAreaMapping } from "../../../../models/employee-area-mapping.model";
import { BioData, BioDataType } from "../../../../shared/integrations/zkteco/zkteco.types";
import { ParsedOperationLog } from "../iclock.parser";

function privilege(value: string | undefined): DevicePrivilege {
  return (DEVICE_PRIVILEGES as readonly string[]).includes(value ?? "") ? value as DevicePrivilege : "0";
}

export class DeviceEmployeeSyncService {
  async syncUsers(device: Device, logs: ParsedOperationLog[]) {
    for (const log of logs) {
      const pin = log.payload.pin;
      if (!pin) continue;
      const [employee] = await Employee.findOrCreate({ where: { employeeId: pin }, defaults: { employeeId: pin, name: log.payload.name ?? pin, devPrivilege: privilege(log.payload.pri) } });
      await employee.update({ name: log.payload.name ?? employee.name, devPrivilege: privilege(log.payload.pri) });
      await this.assignArea(employee.id, device.areaId);
    }
  }

  async ensureEmployeesFromPins(pins: string[], device: Device): Promise<Map<string, number>> {
    const map = new Map<string, number>();
    for (const pin of [...new Set(pins.filter(Boolean))]) {
      const [employee] = await Employee.findOrCreate({ where: { employeeId: pin }, defaults: { employeeId: pin, name: pin, devPrivilege: "0" } });
      map.set(pin, employee.id);
      await this.assignArea(employee.id, device.areaId);
    }
    return map;
  }

  async syncBioData(device: Device, records: BioData[]) {
    if (!records.length) return;
    await sequelize.transaction(async (transaction) => {
      const map = await this.ensureEmployeesFromPinsInTransaction(records.map((record) => record.pin ?? ""), device, transaction);
      for (const record of records) {
        const employeeId = map.get(record.pin ?? "");
        if (!employeeId || !record.pin || !record.tmp) continue;
        const values = this.templateValues(device, employeeId, record.pin, record);
        const existing = await DeviceEmployeeTemplate.findOne({ where: { deviceId: device.id, pin: record.pin, templateType: record.type ?? BioDataType.Universal, fid: Number(record.no ?? 0) }, transaction });
        if (existing) await existing.update(values, { transaction }); else await DeviceEmployeeTemplate.create(values, { transaction });
      }
    });
  }

  async saveBiometrics(device: Device, logs: ParsedOperationLog[], type: BioDataType) {
    const records = logs.map((log) => log.payload);
    await this.syncBioData(device, records.map((record) => ({ pin: record.pin, no: record.fid, type, valid: record.valid, size: record.size, tmp: record.tmp } as BioData)));
    return records.length;
  }

  async saveUserPic(device: Device, logs: ParsedOperationLog[]) {
    for (const log of logs) {
      const employee = log.payload.pin ? await Employee.findOne({ where: { employeeId: log.payload.pin } }) : null;
      if (employee && log.payload.url) await employee.update({ devProfilePicture: log.payload.url });
    }
  }

  private async assignArea(employeeId: number, areaId: number | null) {
    if (areaId) await EmployeeAreaMapping.findOrCreate({ where: { employeeId, areaId }, defaults: { employeeId, areaId } });
  }

  private async ensureEmployeesFromPinsInTransaction(pins: string[], device: Device, transaction: Transaction) {
    const map = new Map<string, number>();
    for (const pin of [...new Set(pins.filter(Boolean))]) {
      const [employee] = await Employee.findOrCreate({ where: { employeeId: pin }, defaults: { employeeId: pin, name: pin, devPrivilege: "0" }, transaction });
      map.set(pin, employee.id);
      if (device.areaId) await EmployeeAreaMapping.findOrCreate({ where: { employeeId: employee.id, areaId: device.areaId }, defaults: { employeeId: employee.id, areaId: device.areaId }, transaction });
    }
    return map;
  }

  private templateValues(device: Device, employeeId: number, pin: string, record: BioData) {
    return { deviceId: device.id, employeeId, deviceSn: device.deviceSn, pin, templateType: record.type ?? BioDataType.Universal, fid: Number(record.no ?? 0), templateIndex: record.index ?? null, valid: record.valid === undefined ? 1 : Number(record.valid), duress: record.duress ?? null, majorVer: record.majorver ?? null, minorVer: record.minorver ?? null, format: record.format ?? null, size: record.tmp?.length ?? 0, data: record.tmp ?? "" };
  }
}

export const deviceEmployeeSyncService = new DeviceEmployeeSyncService();
