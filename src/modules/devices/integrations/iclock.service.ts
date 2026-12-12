import { BioDataType, CmdResponse, GetCdataQuery, PostCdataQuery } from "../../../shared/integrations/zkteco/zkteco.types";
import { IClockParser, ParsedOperationLog } from "./iclock.parser";
import { deviceDataService } from "./services/device-data.service";
import { deviceEmployeeSyncService } from "./services/device-employee-sync.service";
import { deviceSyncService } from "./services/device-sync.service";

export class IClockService {
  async ping(query: { SN: string }) { const device = await deviceSyncService.registerDevice(query.SN); await deviceSyncService.heartbeat(device.id); return "OK"; }
  async cdata(query: GetCdataQuery) { const device = await deviceSyncService.registerDevice(query.SN); await deviceSyncService.heartbeat(device.id); return query.options === "all" ? deviceSyncService.getConfiguration(device.id) : "OK"; }
  async getRequest(query: { SN: string; INFO?: string }) { const device = await deviceSyncService.registerDevice(query.SN); await deviceSyncService.heartbeat(device.id); if (query.INFO) await deviceSyncService.updateDeviceInfo(device, IClockParser.parseGetRequestInfo(query.INFO)); return deviceSyncService.getExecutableCommands(device.deviceSn); }

  async postCdata(query: PostCdataQuery, body: string) {
    const device = await deviceSyncService.registerDevice(query.SN); await deviceSyncService.heartbeat(device.id);
    switch (query.table) {
      case "options": await deviceSyncService.updateDeviceOptions(device, IClockParser.parseDeviceOptions(body)); break;
      case "ATTLOG": await deviceDataService.syncAttendanceRecords(device, IClockParser.parseAttendanceRecords(body)); break;
      case "OPERLOG": {
        const logs = IClockParser.parseOperationLogs(body);
        const byType = (type: ParsedOperationLog["type"]) => logs.filter((log) => log.type === type);
        await deviceDataService.syncOperationLogs(device.id, device.deviceSn, byType("OPLOG"));
        await deviceEmployeeSyncService.syncUsers(device, byType("USER"));
        await deviceEmployeeSyncService.saveBiometrics(device, byType("FP"), BioDataType.Fingerprint);
        await deviceEmployeeSyncService.saveBiometrics(device, byType("FACE"), BioDataType.Face);
        await deviceEmployeeSyncService.saveBiometrics(device, byType("FVEIN"), BioDataType.FingerVein);
        await deviceEmployeeSyncService.saveUserPic(device, byType("USERPIC"));
        break;
      }
      case "BIODATA": await deviceEmployeeSyncService.syncBioData(device, IClockParser.parseBioData(body)); break;
      case "ERRORLOG": await deviceDataService.syncErrorLogs(device.id, device.deviceSn, IClockParser.parseErrorLogs(body)); break;
      case "ATTPHOTO": await deviceDataService.syncAttendancePhoto(device.id, device.deviceSn, IClockParser.parseAttendancePhoto(body)); break;
    }
    if (query.Stamp) { const stampType = query.table === "ATTLOG" ? "attlog" : query.table === "OPERLOG" ? "operlog" : query.table === "BIODATA" ? "biodata" : query.table === "ERRORLOG" ? "errorlog" : query.table === "ATTPHOTO" ? "attphoto" : null; if (stampType) await deviceSyncService.updateStamp(device.id, stampType, Number(query.Stamp)); }
    return "OK";
  }

  async deviceCmd(query: { SN: string }, body: string) { const device = await deviceSyncService.registerDevice(query.SN); await deviceSyncService.heartbeat(device.id); await deviceSyncService.applyDeviceCommandResponses(IClockParser.parseCmdResponses(body)); return "OK"; }
}
export const iclockService = new IClockService();
