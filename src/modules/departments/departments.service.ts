import { Op } from "sequelize";
import { Department } from "../../models/department.model";
import { Employee } from "../../models/employee.model";
import { ApiError } from "../../utils/api-error";
import { CreateDepartmentInput, UpdateDepartmentInput } from "./departments.validation";

function serializeDepartment(department: Department) {
  return { id: department.id, code: department.code, name: department.name };
}

export async function listDepartments(page: number, limit: number, search: string | undefined, sortBy: "code" | "name" | "createdAt", sortOrder: "ASC" | "DESC") {
  const where = search
    ? { [Op.or]: [{ code: { [Op.like]: `%${search}%` } }, { name: { [Op.like]: `%${search}%` } }] }
    : undefined;
  const result = await Department.findAndCountAll({
    where,
    order: [[sortBy, sortOrder]],
    limit,
    offset: (page - 1) * limit,
  });
  return {
    items: result.rows.map(serializeDepartment),
    pagination: { page, limit, total: result.count, totalPages: Math.ceil(result.count / limit) },
  };
}

export async function getDepartment(id: number) {
  const department = await Department.findByPk(id);
  if (!department) throw new ApiError(404, "Department not found");
  return serializeDepartment(department);
}

export async function createDepartment(input: CreateDepartmentInput) {
  if (await Department.findOne({ where: { code: input.code } })) {
    throw new ApiError(409, "Department code is already in use");
  }
  return serializeDepartment(await Department.create(input));
}

export async function updateDepartment(id: number, input: UpdateDepartmentInput) {
  const department = await Department.findByPk(id);
  if (!department) throw new ApiError(404, "Department not found");
  if (input.code && input.code !== department.code) {
    const duplicate = await Department.findOne({ where: { code: input.code, id: { [Op.ne]: id } } });
    if (duplicate) throw new ApiError(409, "Department code is already in use");
  }
  await department.update(input);
  return serializeDepartment(department);
}

export async function deleteDepartment(id: number) {
  const department = await Department.findByPk(id);
  if (!department) throw new ApiError(404, "Department not found");
  if (await Employee.count({ where: { departmentId: id } })) {
    throw new ApiError(409, "Department is still assigned to employees");
  }
  await department.destroy();
}
