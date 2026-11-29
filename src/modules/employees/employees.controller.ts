import { Request, Response } from "express";
import { createEmployee, deleteEmployee, getEmployee, listEmployees, updateEmployee } from "./employees.service";
import { createEmployeeSchema, employeeIdSchema, listEmployeesSchema, updateEmployeeSchema } from "./employees.validation";

export async function listEmployeesController(request: Request, response: Response) {
  const query = listEmployeesSchema.parse(request.query);
  response.json({ success: true, data: await listEmployees(request.auth, query.page, query.limit, query.search, query.areaId, query.sortBy, query.sortOrder) });
}

export async function getEmployeeController(request: Request, response: Response) {
  const { id } = employeeIdSchema.parse(request.params);
  response.json({ success: true, data: { employee: await getEmployee(request.auth, id) } });
}

export async function createEmployeeController(request: Request, response: Response) {
  response.status(201).json({ success: true, data: { employee: await createEmployee(request.auth, createEmployeeSchema.parse(request.body)) } });
}

export async function updateEmployeeController(request: Request, response: Response) {
  const { id } = employeeIdSchema.parse(request.params);
  response.json({ success: true, data: { employee: await updateEmployee(request.auth, id, updateEmployeeSchema.parse(request.body)) } });
}

export async function deleteEmployeeController(request: Request, response: Response) {
  const { id } = employeeIdSchema.parse(request.params);
  await deleteEmployee(request.auth, id);
  response.json({ success: true, message: "Employee deleted successfully" });
}
