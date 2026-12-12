import { z } from "zod";

const deviceAction = z.object({ deviceId: z.coerce.number().int().positive() });
export const rebootSchema = deviceAction;
export const clearLogSchema = deviceAction;
export const clearAdminSchema = deviceAction;
export const uploadEmployeesSchema = deviceAction;
export const downloadEmployeesSchema = deviceAction;
export const enrollFingerprintSchema = deviceAction.extend({ employeeId: z.coerce.number().int().positive(), fid: z.coerce.number().int().min(0).max(9) });
export const downloadAttendancesSchema = deviceAction.extend({ employeeId: z.coerce.number().int().positive().nullable().optional(), startDate: z.string().nullable().optional(), endDate: z.string().nullable().optional() });
export type DeviceActionInput = z.infer<typeof deviceAction>;
export type EnrollFingerprintInput = z.infer<typeof enrollFingerprintSchema>;
export type DownloadAttendancesInput = z.infer<typeof downloadAttendancesSchema>;
