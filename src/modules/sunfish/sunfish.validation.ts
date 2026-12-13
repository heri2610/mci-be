import { z } from "zod";
import { SUNFISH_QUEUE_STATUSES } from "../../models/sunfish-attendance-queue.model";

export const queueAttendanceSchema = z.object({
  mode: z.enum(["UNSENT", "FAILED", "ALL"]).default("UNSENT"),
  attendanceIds: z.array(z.coerce.number().int().positive()).max(10000).optional(),
  deviceIds: z.array(z.coerce.number().int().positive()).max(1000).optional(),
  employeeId: z.coerce.number().int().positive().optional(),
  departmentId: z.coerce.number().int().positive().optional(),
  areaId: z.coerce.number().int().positive().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
}).refine((value) => !value.from || !value.to || value.from <= value.to, {
  message: "from must be earlier than or equal to to",
  path: ["from"],
});

export const listQueueSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(SUNFISH_QUEUE_STATUSES).optional(),
});

export const listAttendanceSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: z.enum(["UNSENT", "PENDING", "PROCESSING", "SENDED", "FAILED", "ALL"]).default("ALL"),
  areaId: z.coerce.number().int().positive().optional(),
  deviceId: z.coerce.number().int().positive().optional(),
  employeeId: z.coerce.number().int().positive().optional(),
  departmentId: z.coerce.number().int().positive().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
}).refine((value) => !value.from || !value.to || value.from <= value.to, {
  message: "from must be earlier than or equal to to",
  path: ["from"],
});

export const processQueueSchema = z.object({
  limit: z.coerce.number().int().positive().max(100).default(50),
});

export type QueueAttendanceInput = z.infer<typeof queueAttendanceSchema>;
