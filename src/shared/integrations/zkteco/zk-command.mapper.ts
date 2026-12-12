import { DeviceEmployeeTemplate } from "../../../models/device-employee-template.model";
import { Employee } from "../../../models/employee.model";
import { BioDataType } from "./zkteco.types";
import { zkCommands } from "./zkteco.command";

export class ZkCmdMapper {
  static user(employee: Employee) {
    return zkCommands.user.update({
      PIN: employee.employeeId,
      Name: employee.name,
      Pri: employee.devPrivilege,
    });
  }

  static template(template: DeviceEmployeeTemplate): string {
    const p = { PIN: template.pin, FID: String(template.fid), Size: String(template.size ?? template.data.length), TMP: template.data, Valid: String(template.valid ?? 1), Index: template.templateIndex ?? undefined, Type: template.templateType, No: String(template.fid), Format: template.format ?? undefined, MajorVer: template.majorVer ?? undefined, MinorVer: template.minorVer ?? undefined, Duress: template.duress ?? undefined };
    switch (template.templateType) {
      case BioDataType.Fingerprint: return zkCommands.biometric.fingerprint.update(p);
      case BioDataType.Face: return zkCommands.biometric.face.update(p);
      case BioDataType.FingerVein: return zkCommands.biometric.fingerVein.update(p);
      default: return zkCommands.biometric.biodata.update(p);
    }
  }
}
