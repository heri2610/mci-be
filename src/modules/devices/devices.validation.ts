import { z } from "zod";

export const deviceIdSchema = z.object({ id: z.coerce.number().int().positive() });
export const listDevicesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(100).optional(),
  areaId: z.coerce.number().int().positive().optional(),
  isRegistered: z.coerce.boolean().optional(),
  isAttendance: z.coerce.boolean().optional(),
});
export const updateDeviceSchema = z.object({
  deviceName: z.string().trim().min(1).max(255).optional(),
  areaId: z.number().int().positive().nullable().optional(),
  timezone: z.string().trim().min(1).max(50).optional(),
  isAttendance: z.boolean().optional(),
  isRegistered: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, "At least one field is required");
export type UpdateDeviceInput = z.infer<typeof updateDeviceSchema>;
