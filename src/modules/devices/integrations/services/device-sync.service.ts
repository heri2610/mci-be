import { Device } from "../../../../models/device.model";
import { DeviceCommand } from "../../../../models/device-command.model";
import { DeviceStamp } from "../../../../models/device-stamp.model";
import { CmdResponse, DeviceOptions, GetRequestQueryInfo } from "../../../../shared/integrations/zkteco/zkteco.types";

export class DeviceSyncService {
  async registerDevice(deviceSn: string): Promise<Device> {
    const [device, created] = await Device.findOrCreate({
      where: { deviceSn },
      defaults: { deviceSn, deviceOption: {}, isRegistered: false, isAttendance: true, heartbeat: 30, timezone: "7" },
    });
    if (created) await DeviceStamp.create({ deviceId: device.id, attlog: 0, operlog: 0, attphoto: 0, biodata: 0, idcard: 0, errorlog: 0 });
    return device;
  }

  async heartbeat(deviceId: number) {
    await Device.update({ lastHeartbeat: new Date() }, { where: { id: deviceId } });
  }

  async updateDeviceInfo(device: Device, info: GetRequestQueryInfo) {
    await device.update({
      firmwareVersion: info.FirmwareVersion ?? device.firmwareVersion,
      deviceIp: info.IpAddress ?? device.deviceIp,
      totalAttendanceRecord: this.numberOr(info.TotalAttendanceRecord, device.totalAttendanceRecord),
      totalEnrolledUser: this.numberOr(info.TotalEnrolledUser, device.totalEnrolledUser),
      totalEnrolledFingerprint: this.numberOr(info.TotalEnrolledFingerprint, device.totalEnrolledFingerprint),
      totalEnrolledFace: this.numberOr(info.TotalEnrolledFace, device.totalEnrolledFace),
      fingerprintAlgorithmVersion: info.FingerprintAlgorithmVersion ?? device.fingerprintAlgorithmVersion,
      faceAlgorithmVersion: info.FaceAlgorithmVersion ?? device.faceAlgorithmVersion,
      requiredFaceEnrollment: info.RequiredFaceEnrollment ?? device.requiredFaceEnrollment,
      value10: info.Value10 ?? device.value10,
    });
  }

  async updateDeviceOptions(device: Device, options: DeviceOptions) {
    await device.update({ deviceOption: options, deviceName: device.deviceName ?? options.DeviceName ?? null, deviceIp: options.IPAddress ?? device.deviceIp });
  }

  async updateStamp(deviceId: number, type: "attlog" | "operlog" | "attphoto" | "biodata" | "idcard" | "errorlog", stamp: number) {
    const [row] = await DeviceStamp.findOrCreate({ where: { deviceId }, defaults: { deviceId, attlog: 0, operlog: 0, attphoto: 0, biodata: 0, idcard: 0, errorlog: 0 } });
    await row.update({ [type]: stamp });
  }

  async getConfiguration(deviceId: number): Promise<string> {
    const device = await Device.findByPk(deviceId, { include: [DeviceStamp] });
    if (!device) throw new Error("Device not found");
    const stamp = device.stamp;
    return `GET OPTION FROM: ${device.deviceSn}\nATTLOGStamp=${stamp?.attlog ?? 0}\nOPERLOGStamp=${stamp?.operlog ?? 0}\nATTPHOTOStamp=${stamp?.attphoto ?? 0}\nBIODATAStamp=${stamp?.biodata ?? 0}\nIDCARDStamp=${stamp?.idcard ?? 0}\nERRORLOGStamp=${stamp?.errorlog ?? 0}\nErrorDelay=60\nDelay=${device.heartbeat}\nTransTimes=${device.transferTime ?? "19:00"}\nTransInterval=${device.transferInterval ?? "1"}\nTransFlag=TransData AttLog\tOpLog\tAttPhoto\tEnrollUser\tChgUser\tEnrollFP\tChgFP\tFACE\tUserPic\tWORKCODE\tBioPhoto\nTimeZone=${device.timezone}\nRealtime=1\nEncrypt=0\nServerVer=2.4.1\nPushProtVer=2.4.1`;
  }

  async getExecutableCommands(deviceSn: string): Promise<string> {
    const commands = await DeviceCommand.findAll({ where: { deviceSn, status: "UNEXECUTED" }, limit: 50, order: [["id", "ASC"]] });
    if (!commands.length) return "OK";
    await DeviceCommand.update({ status: "EXECUTING" }, { where: { id: commands.map((command) => command.id) } });
    return commands.map((command) => `C:${command.id}:${command.cmd}`).join("\n");
  }

  async applyDeviceCommandResponses(responses: CmdResponse[]) {
    await Promise.all(responses.filter((response) => response.id).map((response) => DeviceCommand.update({ status: response.return === "OK" ? "DONE" : "FAILED", reply: JSON.stringify(response) }, { where: { id: Number(response.id) } })));
  }

  private numberOr(value: string | undefined, fallback: number) {
    const parsed = Number(value);
    return value !== undefined && Number.isFinite(parsed) ? parsed : fallback;
  }
}

export const deviceSyncService = new DeviceSyncService();
