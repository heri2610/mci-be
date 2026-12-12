import { AttendancePhoto, AttendanceRecord, BioData, CmdResponse, DeviceOptions, ErrorLog, GetRequestQueryInfo, OpLogType } from "../../../shared/integrations/zkteco/zkteco.types";

export interface ParsedOperationLog { type: OpLogType; payload: Record<string, string>; raw: string }

export class IClockParser {
  private static keyValue(input: string, delimiter = "\t", lower = true): Record<string, string> {
    const output: Record<string, string> = {};
    for (const entry of input.split(delimiter)) {
      const index = entry.indexOf("=");
      if (index < 1) continue;
      const key = entry.slice(0, index).trim();
      output[lower ? key.toLowerCase() : key.replace(/^~+/, "")] = entry.slice(index + 1).trim();
    }
    return output;
  }

  static parseDeviceOptions(body: string): DeviceOptions {
    return this.keyValue(body, ",", false);
  }

  static parseGetRequestInfo(info: string): GetRequestQueryInfo {
    const fields: (keyof GetRequestQueryInfo)[] = ["FirmwareVersion", "TotalEnrolledUser", "TotalEnrolledFingerprint", "TotalAttendanceRecord", "IpAddress", "FingerprintAlgorithmVersion", "FaceAlgorithmVersion", "RequiredFaceEnrollment", "TotalEnrolledFace", "Value10"];
    const result: GetRequestQueryInfo = {};
    info.split(",").forEach((value, index) => { const field = fields[index]; if (field) result[field] = value.trim(); });
    return result;
  }

  static parseAttendanceRecords(body: string): AttendanceRecord[] {
    const fields: (keyof AttendanceRecord)[] = ["Pin", "Time", "Status", "Verify", "Workcode", "Reserved1", "Reserved2", "Mask", "Temperature", "ConvTemperature"];
    return body.trim() ? body.trim().split(/\r?\n/).map((line) => {
      const values = line.split("\t");
      return { Pin: values[0] ?? "", Time: values[1] ?? "", Status: values[2] ?? "0", Verify: values[3] ?? "0", Workcode: values[4] ?? "", Reserved1: values[5] ?? "", Reserved2: values[6] ?? "", Mask: Number(values[7]) || 0, Temperature: values[8] ?? "", ConvTemperature: values[9] ?? "" };
    }) : [];
  }

  static parseOperationLogs(body: string): ParsedOperationLog[] {
    return body.trim() ? body.trim().split(/\r?\n/).map((line) => {
      const index = line.indexOf(" ");
      const type = (index < 0 ? line : line.slice(0, index)).trim() as OpLogType;
      return { type, payload: this.keyValue(index < 0 ? "" : line.slice(index + 1)), raw: line };
    }) : [];
  }

  static parseBioData(body: string): BioData[] {
    return this.parseOperationLogs(body).filter((log) => log.type === "BIODATA").map((log) => log.payload as BioData);
  }

  static parseErrorLogs(body: string): ErrorLog[] {
    return this.parseOperationLogs(body).filter((log) => log.type === "ERRORLOG").map((log) => log.payload as ErrorLog);
  }

  static parseAttendancePhoto(body: string): AttendancePhoto {
    const lines = body.trim().split(/\r?\n/);
    const result: AttendancePhoto = {};
    for (const line of lines.slice(0, 3)) {
      const [key, ...parts] = line.split("=");
      if (key?.toLowerCase() === "pin") result.PIN = parts.join("=");
      if (key?.toLowerCase() === "sn") result.SN = parts.join("=");
      if (key?.toLowerCase() === "size") result.size = parts.join("=");
    }
    result.CMD = lines.slice(3).join("\n").split("\0")[0];
    return result;
  }

  static parseCmdResponses(body: string): CmdResponse[] {
    return body.trim() ? body.trim().split(/\r?\n/).map((line) => Object.fromEntries(line.split("&").map((entry) => { const [key, ...value] = entry.split("="); return [key?.toLowerCase(), value.join("=")]; }).filter(([key]) => Boolean(key)))) as CmdResponse[] : [];
  }
}
