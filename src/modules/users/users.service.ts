import bcrypt from "bcryptjs";
import { Op } from "sequelize";
import type { Transaction } from "sequelize";
import sequelize from "../../config/database";
import { Area } from "../../models/area.model";
import { User, UserRole } from "../../models/user.model";
import { UserAreaMapping } from "../../models/user-area-mapping.model";
import { ApiError } from "../../utils/api-error";
import { serializeUser } from "../auth/auth.service";
import { CreateUserInput, UpdateUserInput } from "./users.validation";

const userInclude = [{ model: Area, through: { attributes: [] } }];

async function validateAreaIds(areaIds: number[], transaction: Transaction) {
  const uniqueAreaIds = [...new Set(areaIds)];
  if (uniqueAreaIds.length === 0) return uniqueAreaIds;

  const areas = await Area.findAll({ where: { id: uniqueAreaIds }, transaction });
  if (areas.length !== uniqueAreaIds.length) {
    throw new ApiError(400, "One or more areas do not exist");
  }

  return uniqueAreaIds;
}

function assertAreaAssignments(role: UserRole, areaIds: number[]) {
  if (role === "superadmin" && areaIds.length > 0) {
    throw new ApiError(400, "Superadmin users must not have area assignments");
  }
}

async function replaceAreaMappings(userId: number, areaIds: number[], transaction: Transaction) {
  await UserAreaMapping.destroy({ where: { userId }, transaction });
  if (areaIds.length > 0) {
    await UserAreaMapping.bulkCreate(
      areaIds.map((areaId) => ({ userId, areaId })),
      { transaction },
    );
  }
}

export async function listUsers(page: number, pageSize: number, search?: string) {
  const where = search
    ? { [Op.or]: [{ name: { [Op.like]: `%${search}%` } }, { username: { [Op.like]: `%${search}%` } }] }
    : undefined;
  const result = await User.findAndCountAll({
    where,
    include: userInclude,
    distinct: true,
    order: [["id", "DESC"]],
    limit: pageSize,
    offset: (page - 1) * pageSize,
  });

  return {
    items: result.rows.map(serializeUser),
    pagination: { page, pageSize, total: result.count, totalPages: Math.ceil(result.count / pageSize) },
  };
}

export async function createUser(input: CreateUserInput) {
  const existingUser = await User.findOne({ where: { username: input.username } });
  if (existingUser) throw new ApiError(409, "Username is already in use");
  if (input.role === "admin_area" && input.areaIds.length === 0) {
    throw new ApiError(400, "admin_area users require at least one area assignment");
  }
  assertAreaAssignments(input.role, input.areaIds);

  const user = await sequelize.transaction(async (transaction) => {
    const areaIds = await validateAreaIds(input.areaIds, transaction);
    const createdUser = await User.create(
      {
        name: input.name,
        username: input.username,
        passwordHash: await bcrypt.hash(input.password, 12),
        role: input.role,
        isActive: input.isActive,
      },
      { transaction },
    );
    await replaceAreaMappings(createdUser.id, areaIds, transaction);
    return createdUser;
  });

  const createdUser = await User.findByPk(user.id, { include: userInclude });
  if (!createdUser) throw new ApiError(500, "User could not be loaded after creation");
  return serializeUser(createdUser);
}

export async function getUser(userId: number) {
  const user = await User.findByPk(userId, { include: userInclude });
  if (!user) throw new ApiError(404, "User not found");
  return serializeUser(user);
}

export async function updateUser(userId: number, input: UpdateUserInput, actorId: number) {
  const existingUser = await User.findByPk(userId, { include: userInclude });
  if (!existingUser) throw new ApiError(404, "User not found");

  if (userId === actorId && (input.role !== undefined || input.areaIds !== undefined || input.isActive !== undefined)) {
    throw new ApiError(400, "You cannot change your own role, area assignment, or active status");
  }

  if (input.username && input.username !== existingUser.username) {
    const usernameTaken = await User.findOne({
      where: { username: input.username, id: { [Op.ne]: userId } },
    });
    if (usernameTaken) throw new ApiError(409, "Username is already in use");
  }

  const nextRole = input.role ?? existingUser.role;
  const nextAreaIds = input.areaIds ?? (existingUser.areas ?? []).map((area) => area.id);
  if (nextRole === "admin_area" && nextAreaIds.length === 0) {
    throw new ApiError(400, "admin_area users require at least one area assignment");
  }
  assertAreaAssignments(nextRole, nextAreaIds);

  await sequelize.transaction(async (transaction) => {
    const areaIds = await validateAreaIds(nextAreaIds, transaction);
    const updates: Partial<Pick<User, "name" | "username" | "role" | "isActive" | "passwordHash">> = {};
    if (input.name !== undefined) updates.name = input.name;
    if (input.username !== undefined) updates.username = input.username;
    if (input.role !== undefined) updates.role = input.role;
    if (input.isActive !== undefined) updates.isActive = input.isActive;
    if (input.password !== undefined) updates.passwordHash = await bcrypt.hash(input.password, 12);

    if (Object.keys(updates).length > 0) await existingUser.update(updates, { transaction });
    await replaceAreaMappings(userId, areaIds, transaction);
  });

  const updatedUser = await User.findByPk(userId, { include: userInclude });
  if (!updatedUser) throw new ApiError(500, "User could not be loaded after update");
  return serializeUser(updatedUser);
}

export async function deactivateUser(userId: number, actorId: number) {
  if (userId === actorId) throw new ApiError(400, "You cannot deactivate your own account");
  const user = await User.findByPk(userId);
  if (!user) throw new ApiError(404, "User not found");
  await user.update({ isActive: false });
}
