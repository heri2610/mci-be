import { z } from "zod";

export const departmentIdSchema = z.object({ id: z.coerce.number().int().positive() });

export const listDepartmentsSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(["code", "name", "createdAt"]).default("name"),
  sortOrder: z.enum(["ASC", "DESC"]).default("ASC"),
});

export const departmentLookupSchema = z.object({
  search: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().positive().max(500).default(500),
});

export const createDepartmentSchema = z.object({
  code: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(150),
});

export const updateDepartmentSchema = createDepartmentSchema
  .partial()
  .refine((input) => Object.keys(input).length > 0, "At least one field is required");

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
