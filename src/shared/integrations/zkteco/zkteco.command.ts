import { OpUpdateTemplate, OpUpdateUser } from "./zkteco.types";

function serialize(data: object): string {
  return Object.entries(data as Record<string, unknown>).filter(([, value]) => value !== undefined && value !== null && value !== "").map(([key, value]) => `${key}=${value}`).join("\t");
}

export const zkCommands = {
  control: {
    reboot: () => "REBOOT",
    clearLog: () => "CLEAR LOG",
    clearAdmin: () => "CLEAR ADMIN",
  },
  query: {
    attLog: (p: { PIN?: string | null; StartTime?: string | null; EndTime?: string | null }) => `DATA QUERY ATTLOG ${serialize(p)}`,
    userInfo: (p: { PIN?: string }) => `DATA QUERY USERINFO ${serialize(p)}`,
  },
  user: {
    update: (p: OpUpdateUser) => `DATA UPDATE USERINFO ${serialize(p)}`,
    delete: (pin: string) => `DATA DELETE USERINFO PIN ${pin}`,
  },
  biometric: {
    fingerprint: { update: (p: OpUpdateTemplate) => `DATA UPDATE FINGERTMP ${serialize(p)}` },
    face: { update: (p: OpUpdateTemplate) => `DATA UPDATE FACE ${serialize(p)}` },
    fingerVein: { update: (p: OpUpdateTemplate) => `DATA UPDATE FVEIN ${serialize(p)}` },
    biodata: { update: (p: OpUpdateTemplate) => `DATA UPDATE BIODATA ${serialize(p)}` },
  },
  remoteEnrollment: {
    fingerprint: (p: { PIN: string; FID: number; RETRY: number; OVERWRITE: 0 | 1 }) => `ENROLL_FP ${serialize(p)}`,
  },
};
