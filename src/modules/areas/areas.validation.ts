import { z } from "zod";

export const areaIdSchema = z.object({ id: z.coerce.number().int().positive() });

export const listAreasSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(["code", "name", "createdAt"]).default("name"),
  sortOrder: z.enum(["ASC", "DESC"]).default("ASC"),
});

export const areaLookupSchema = z.object({
  search: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().positive().max(500).default(500),
});

export const createAreaSchema = z.object({
  code: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(5000).nullable().optional(),
});

export const updateAreaSchema = createAreaSchema
  .partial()
  .refine((input) => Object.keys(input).length > 0, "At least one field is required");

export type CreateAreaInput = z.infer<typeof createAreaSchema>;
export type UpdateAreaInput = z.infer<typeof updateAreaSchema>;
