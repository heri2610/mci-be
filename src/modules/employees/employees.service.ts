import { Op } from "sequelize";
import type { Transaction } from "sequelize";
import sequelize from "../../config/database";
import { AuthContext, getAreaScope } from "../../middlewares/auth.middleware";
import { Area } from "../../models/area.model";
import { Department } from "../../models/department.model";
import { Employee, DevicePrivilege } from "../../models/employee.model";
import { EmployeeAreaMapping } from "../../models/employee-area-mapping.model";
import { ApiError } from "../../utils/api-error";
import { CreateEmployeeInput, UpdateEmployeeInput } from "./employees.validation";

const areaInclude = { model: Area, through: { attributes: [] } };

function serializeEmployee(employee: Employee) {
  return {
    id: employee.id,
    employeeId: employee.employeeId,
    name: employee.name,
    devProfilePicture: employee.devProfilePicture,
    devPrivilege: employee.devPrivilege,
    nik: employee.nik,
    department: employee.department
      ? { id: employee.department.id, code: employee.department.code, name: employee.department.name }
      : null,
    areas: (employee.areas ?? []).map((area) => ({ id: area.id, code: area.code, name: area.name })),
  };
}

function uniqueIds(areaIds: number[]) {
  return [...new Set(areaIds)];
}

async function validateAreaIds(areaIds: number[], auth: AuthContext | undefined, transaction: Transaction) {
  const ids = uniqueIds(areaIds);
  const scope = getAreaScope(auth);
  if (!scope.unrestricted && ids.some((areaId) => !scope.areaIds.includes(areaId))) {
    throw new ApiError(403, "One or more selected areas are outside your assignment");
  }
  if (ids.length === 0) return ids;
  const areas = await Area.findAll({ where: { id: ids }, transaction });
  if (areas.length !== ids.length) throw new ApiError(400, "One or more areas do not exist");
  return ids;
}

async function validateDepartment(departmentId: number | null | undefined, transaction: Transaction) {
  if (departmentId === undefined || departmentId === null) return;
  if (!(await Department.findByPk(departmentId, { transaction }))) {
    throw new ApiError(400, "Department does not exist");
  }
}

async function syncAreaMappings(employeeId: number, areaIds: number[], transaction: Transaction) {
  await EmployeeAreaMapping.destroy({ where: { employeeId }, transaction });
  if (areaIds.length > 0) {
    await EmployeeAreaMapping.bulkCreate(
      areaIds.map((areaId) => ({ employeeId, areaId })),
      { transaction },
    );
  }
}

function buildScopeInclude(auth: AuthContext | undefined, areaId?: number) {
  const scope = getAreaScope(auth);
  if (scope.unrestricted) {
    return areaId ? [{ model: Area, through: { attributes: [] }, where: { id: areaId }, required: true }] : [areaInclude];
  }
  const allowedIds = areaId ? [areaId] : scope.areaIds;
  return [{ model: Area, through: { attributes: [] }, where: { id: allowedIds }, required: true }];
}

function buildSearchWhere(search?: string) {
  if (!search) return undefined;
  return {
    [Op.or]: [
      { employeeId: { [Op.like]: `%${search}%` } },
      { name: { [Op.like]: `%${search}%` } },
      { nik: { [Op.like]: `%${search}%` } },
    ],
  };
}

function serializeEmployeeLookup(employee: Employee) {
  return { id: employee.id, code: employee.employeeId, name: employee.name ?? employee.employeeId };
}

export async function listEmployees(
  auth: AuthContext | undefined,
  page: number,
  limit: number,
  search: string | undefined,
  employeeId: string | undefined,
  areaId: number | undefined,
  departmentId: number | undefined,
  sortBy: "employeeId" | "name" | "createdAt",
  sortOrder: "ASC" | "DESC",
) {
  const scope = getAreaScope(auth);
  if (!scope.unrestricted && scope.areaIds.length === 0) {
    return { items: [], pagination: { page, limit, total: 0, totalPages: 0 } };
  }
  if (!scope.unrestricted && areaId !== undefined && !scope.areaIds.includes(areaId)) {
    throw new ApiError(403, "You do not have access to this area");
  }
  const result = await Employee.findAndCountAll({
    where: { ...(buildSearchWhere(search) ?? {}), ...(employeeId ? { employeeId } : {}), ...(departmentId !== undefined ? { departmentId } : {}) },
    include: [Department, ...buildScopeInclude(auth, areaId)],
    distinct: true,
    order: [[sortBy, sortOrder]],
    limit,
    offset: (page - 1) * limit,
  });
  return {
    items: result.rows.map(serializeEmployee),
    pagination: { page, limit, total: result.count, totalPages: Math.ceil(result.count / limit) },
  };
}

export async function lookupEmployees(auth: AuthContext | undefined, limit: number, search?: string, areaId?: number, departmentId?: number) {
  const scope = getAreaScope(auth);
  if (!scope.unrestricted && scope.areaIds.length === 0) return [];
  if (!scope.unrestricted && areaId !== undefined && !scope.areaIds.includes(areaId)) {
    throw new ApiError(403, "You do not have access to this area");
  }
  const employees = await Employee.findAll({
    where: { ...(buildSearchWhere(search) ?? {}), ...(departmentId !== undefined ? { departmentId } : {}) },
    attributes: ["id", "employeeId", "name"],
    include: buildScopeInclude(auth, areaId),
    order: [["name", "ASC"], ["employeeId", "ASC"]],
    limit,
  });
  return [...new Map(employees.map((employee) => [employee.id, serializeEmployeeLookup(employee)])).values()];
}

async function findEmployeeInScope(auth: AuthContext | undefined, employeeId: number) {
  const scope = getAreaScope(auth);
  if (!scope.unrestricted && scope.areaIds.length === 0) throw new ApiError(404, "Employee not found");
  const employee = await Employee.findOne({
    where: { id: employeeId },
    include: [Department, ...buildScopeInclude(auth)],
  });
  if (!employee) throw new ApiError(404, "Employee not found");
  return employee;
}

export async function getEmployee(auth: AuthContext | undefined, employeeId: number) {
  return serializeEmployee(await findEmployeeInScope(auth, employeeId));
}

export async function createEmployee(auth: AuthContext | undefined, input: CreateEmployeeInput) {
  if (await Employee.findOne({ where: { employeeId: input.employeeId } })) {
    throw new ApiError(409, "Employee ID is already in use");
  }
  const employee = await sequelize.transaction(async (transaction) => {
    const areaIds = await validateAreaIds(input.areaIds, auth, transaction);
    await validateDepartment(input.departmentId, transaction);
    const created = await Employee.create(
      {
        employeeId: input.employeeId,
        name: input.name ?? null,
        devProfilePicture: input.devProfilePicture ?? null,
        devPrivilege: input.devPrivilege as DevicePrivilege,
        nik: input.nik ?? null,
        departmentId: input.departmentId ?? null,
      },
      { transaction },
    );
    if (areaIds.length > 0) await syncAreaMappings(created.id, areaIds, transaction);
    return created;
  });
  return getEmployee(auth, employee.id);
}

export async function updateEmployee(auth: AuthContext | undefined, employeeId: number, input: UpdateEmployeeInput) {
  const existing = await findEmployeeInScope(auth, employeeId);
  if (input.employeeId && input.employeeId !== existing.employeeId) {
    const duplicate = await Employee.findOne({ where: { employeeId: input.employeeId, id: { [Op.ne]: employeeId } } });
    if (duplicate) throw new ApiError(409, "Employee ID is already in use");
  }

  await sequelize.transaction(async (transaction) => {
    if (input.departmentId !== undefined) await validateDepartment(input.departmentId, transaction);
    const updates: Partial<Pick<Employee, "employeeId" | "name" | "devProfilePicture" | "devPrivilege" | "nik" | "departmentId">> = {};
    if (input.employeeId !== undefined) updates.employeeId = input.employeeId;
    if (input.name !== undefined) updates.name = input.name;
    if (input.devProfilePicture !== undefined) updates.devProfilePicture = input.devProfilePicture;
    if (input.devPrivilege !== undefined) updates.devPrivilege = input.devPrivilege as DevicePrivilege;
    if (input.nik !== undefined) updates.nik = input.nik;
    if (input.departmentId !== undefined) updates.departmentId = input.departmentId;
    if (Object.keys(updates).length > 0) await existing.update(updates, { transaction });
    if (input.areaIds !== undefined) {
      const areaIds = await validateAreaIds(input.areaIds, auth, transaction);
      await syncAreaMappings(employeeId, areaIds, transaction);
    }
  });
  return getEmployee(auth, employeeId);
}

export async function deleteEmployee(auth: AuthContext | undefined, employeeId: number) {
  const existing = await findEmployeeInScope(auth, employeeId);
  await sequelize.transaction(async (transaction) => {
    await EmployeeAreaMapping.destroy({ where: { employeeId: existing.id }, transaction });
    await existing.destroy({ transaction });
  });
}
