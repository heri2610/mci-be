import { z } from "zod";
import { DEVICE_PRIVILEGES } from "../../models/employee.model";

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
const devicePrivilege = z.preprocess((value) => String(value), z.enum(DEVICE_PRIVILEGES));
const areaIds = z.array(z.coerce.number().int().positive()).max(100);

export const employeeIdSchema = z.object({ id: z.coerce.number().int().positive() });

export const listEmployeesSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(100).optional(),
  employeeId: z.string().trim().max(100).optional(),
  areaId: z.coerce.number().int().positive().optional(),
  departmentId: z.coerce.number().int().positive().optional(),
  sortBy: z.enum(["employeeId", "name", "createdAt"]).default("employeeId"),
  sortOrder: z.enum(["ASC", "DESC"]).default("ASC"),
});

export const employeeLookupSchema = z.object({
  search: z.string().trim().max(100).optional(),
  areaId: z.coerce.number().int().positive().optional(),
  departmentId: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(500).default(500),
});

export const createEmployeeSchema = z.object({
  employeeId: z.string().trim().min(1).max(100),
  name: optionalText(255),
  devProfilePicture: optionalText(100000),
  devPrivilege: devicePrivilege.default("0"),
  nik: optionalText(100),
  departmentId: z.coerce.number().int().positive().nullable().optional(),
  areaIds: areaIds.default([]),
});

export const updateEmployeeSchema = z
  .object({
    employeeId: z.string().trim().min(1).max(100).optional(),
    name: optionalText(255),
    devProfilePicture: optionalText(100000),
    devPrivilege: devicePrivilege.optional(),
    nik: optionalText(100),
    departmentId: z.coerce.number().int().positive().nullable().optional(),
    areaIds: areaIds.optional(),
  })
  .refine((input) => Object.keys(input).length > 0, "At least one field is required");

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
