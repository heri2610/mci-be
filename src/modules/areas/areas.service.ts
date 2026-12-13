import { Op } from "sequelize";
import { Area } from "../../models/area.model";
import { EmployeeAreaMapping } from "../../models/employee-area-mapping.model";
import { UserAreaMapping } from "../../models/user-area-mapping.model";
import { ApiError } from "../../utils/api-error";
import { AuthContext, getAreaScope } from "../../middlewares/auth.middleware";
import { CreateAreaInput, UpdateAreaInput } from "./areas.validation";

function serializeArea(area: Area) {
  return { id: area.id, code: area.code, name: area.name, description: area.description ?? null };
}

function buildWhere(auth: AuthContext | undefined, search?: string) {
  const scope = getAreaScope(auth);
  const where = {
    ...(!scope.unrestricted ? { id: scope.areaIds } : {}),
    ...(search ? { [Op.or]: [{ code: { [Op.like]: `%${search}%` } }, { name: { [Op.like]: `%${search}%` } }] } : {}),
  };
  return { where, scope };
}

export async function listAreas(
  auth: AuthContext | undefined,
  page: number,
  limit: number,
  search: string | undefined,
  sortBy: "code" | "name" | "createdAt",
  sortOrder: "ASC" | "DESC",
) {
  const { where } = buildWhere(auth, search);
  const result = await Area.findAndCountAll({
    where,
    order: [[sortBy, sortOrder]],
    limit,
    offset: (page - 1) * limit,
  });
  return {
    items: result.rows.map(serializeArea),
    pagination: { page, limit, total: result.count, totalPages: Math.ceil(result.count / limit) },
  };
}

export async function lookupAreas(auth: AuthContext | undefined, limit: number, search?: string) {
  const { where } = buildWhere(auth, search);
  const items = await Area.findAll({ where, order: [["name", "ASC"]], limit });
  return items.map((area) => ({ id: area.id, code: area.code, name: area.name }));
}

export async function getArea(auth: AuthContext | undefined, areaId: number) {
  const { scope } = buildWhere(auth);
  if (!scope.unrestricted && !scope.areaIds.includes(areaId)) throw new ApiError(404, "Area not found");
  const area = await Area.findByPk(areaId);
  if (!area) throw new ApiError(404, "Area not found");
  return serializeArea(area);
}

export async function createArea(input: CreateAreaInput) {
  const existing = await Area.findOne({ where: { code: input.code } });
  if (existing) throw new ApiError(409, "Area code is already in use");
  const area = await Area.create({ ...input, description: input.description ?? null });
  return serializeArea(area);
}

export async function updateArea(areaId: number, input: UpdateAreaInput) {
  const area = await Area.findByPk(areaId);
  if (!area) throw new ApiError(404, "Area not found");
  if (input.code && input.code !== area.code) {
    const existing = await Area.findOne({ where: { code: input.code, id: { [Op.ne]: areaId } } });
    if (existing) throw new ApiError(409, "Area code is already in use");
  }
  await area.update(input);
  return serializeArea(area);
}

export async function deleteArea(areaId: number) {
  const area = await Area.findByPk(areaId);
  if (!area) throw new ApiError(404, "Area not found");
  const [userCount, employeeCount] = await Promise.all([
    UserAreaMapping.count({ where: { areaId } }),
    EmployeeAreaMapping.count({ where: { areaId } }),
  ]);
  if (userCount > 0 || employeeCount > 0) {
    throw new ApiError(409, "Area is still assigned to users or employees");
  }
  await area.destroy();
}
