export type PostCdataTable = "options" | "ATTLOG" | "ATTPHOTO" | "OPERLOG" | "BIODATA" | "ERRORLOG";
export type OpLogType = "OPLOG" | "USER" | "IDCARD" | "FP" | "FACE" | "FVEIN" | "USERPIC" | "BIOPHOTO" | "BIODATA" | "ERRORLOG";

export enum BioDataType {
  Universal = "0",
  Fingerprint = "1",
  Face = "2",
  Voiceprint = "3",
  Iris = "4",
  Retina = "5",
  Palmprint = "6",
  FingerVein = "7",
  Palm = "8",
  VisibleLightFace = "9",
}

export interface PostCdataQuery { SN: string; table: PostCdataTable; Stamp?: string; type?: string }
export interface GetCdataQuery { SN: string; options?: string; pushver?: string; language?: string; pushcommkey?: string }
export interface CmdResponse { id?: string; return?: string; cmd?: string }
export interface GetRequestQueryInfo {
  FirmwareVersion?: string; TotalEnrolledUser?: string; TotalEnrolledFingerprint?: string;
  TotalAttendanceRecord?: string; IpAddress?: string; FingerprintAlgorithmVersion?: string;
  FaceAlgorithmVersion?: string; RequiredFaceEnrollment?: string; TotalEnrolledFace?: string; Value10?: string;
}
export interface DeviceOptions { [key: string]: string | undefined }
export interface AttendanceRecord {
  Pin: string; Time: string; Status: string; Verify: string; Workcode: string;
  Reserved1: string; Reserved2: string; Mask: number; Temperature: string; ConvTemperature: string;
}
export interface AttendancePhoto { PIN?: string; SN?: string; size?: string; CMD?: string }
export interface BioData {
  pin?: string; no?: string; index?: string; valid?: string; duress?: string; type?: BioDataType;
  majorver?: string; minorver?: string; format?: string; tmp?: string;
}
export interface ErrorLog { errcode?: string; errmsg?: string; dataorigin?: string; cmdid?: string; additional?: string }
export interface OpUpdateUser { PIN: string; Name?: string | null; Pri?: string | null; Card?: string | null; Passwd?: string | null; Verify?: string | null; ViceCard?: string | null; Grp?: string | null; TZ?: string | null }
export interface OpUpdateTemplate { PIN: string; FID?: string; Size?: string; TMP?: string; Valid?: string; Index?: string; Type?: string; No?: string; Format?: string; MajorVer?: string; MinorVer?: string; Duress?: string }
