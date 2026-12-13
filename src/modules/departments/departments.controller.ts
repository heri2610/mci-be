import { Request, Response } from "express";
import { createDepartment, deleteDepartment, getDepartment, listDepartments, lookupDepartments, updateDepartment } from "./departments.service";
import { createDepartmentSchema, departmentIdSchema, departmentLookupSchema, listDepartmentsSchema, updateDepartmentSchema } from "./departments.validation";

export async function listDepartmentsController(request: Request, response: Response) {
  const query = listDepartmentsSchema.parse(request.query);
  response.json({ success: true, data: await listDepartments(query.page, query.limit, query.search, query.sortBy, query.sortOrder) });
}

export async function lookupDepartmentsController(request: Request, response: Response) {
  const query = departmentLookupSchema.parse(request.query);
  response.json({ success: true, data: { items: await lookupDepartments(request.auth, query.limit, query.search) } });
}

export async function getDepartmentController(request: Request, response: Response) {
  const { id } = departmentIdSchema.parse(request.params);
  response.json({ success: true, data: { department: await getDepartment(id) } });
}

export async function createDepartmentController(request: Request, response: Response) {
  response.status(201).json({ success: true, data: { department: await createDepartment(createDepartmentSchema.parse(request.body)) } });
}

export async function updateDepartmentController(request: Request, response: Response) {
  const { id } = departmentIdSchema.parse(request.params);
  response.json({ success: true, data: { department: await updateDepartment(id, updateDepartmentSchema.parse(request.body)) } });
}

export async function deleteDepartmentController(request: Request, response: Response) {
  const { id } = departmentIdSchema.parse(request.params);
  await deleteDepartment(id);
  response.json({ success: true, message: "Department deleted successfully" });
}
