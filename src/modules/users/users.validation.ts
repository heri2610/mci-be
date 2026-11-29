import { z } from "zod";
import { USER_ROLES } from "../../models/user.model";

const roleSchema = z.enum(USER_ROLES);
const areaIdsSchema = z.array(z.coerce.number().int().positive()).max(100);

export const userIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const listUsersSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(100).optional(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(150),
  username: z.string().trim().min(1).max(100),
  password: z.string().min(8).max(128),
  role: roleSchema,
  isActive: z.boolean().default(true),
  areaIds: areaIdsSchema.default([]),
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1).max(150).optional(),
    username: z.string().trim().min(1).max(100).optional(),
    password: z.string().min(8).max(128).optional(),
    role: roleSchema.optional(),
    isActive: z.boolean().optional(),
    areaIds: areaIdsSchema.optional(),
  })
  .refine((input) => Object.keys(input).length > 0, "At least one field is required");

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
