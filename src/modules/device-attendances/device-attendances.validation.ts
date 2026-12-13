import { z } from "zod";

export const listDeviceAttendancesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  areaId: z.coerce.number().int().positive().optional(),
  employeeId: z.coerce.number().int().positive().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
}).refine((value) => !value.from || !value.to || value.from <= value.to, {
  message: "from must be earlier than or equal to to",
  path: ["from"],
});

export type ListDeviceAttendancesInput = z.infer<typeof listDeviceAttendancesSchema>;
