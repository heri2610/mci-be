import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { Area } from "../../models/area.model";
import { User } from "../../models/user.model";
import { env } from "../../config/env";
import { ApiError } from "../../utils/api-error";
import { LoginInput } from "./auth.validation";
import { SafeUser } from "./auth.types";

export function serializeUser(user: User): SafeUser {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    isActive: user.isActive,
    hasGlobalAccess: user.role === "superadmin",
    areas: (user.areas ?? []).map((area) => ({
      id: area.id,
      code: area.code,
      name: area.name,
    })),
  };
}

export async function findUserWithAreas(userId: number): Promise<User | null> {
  return User.findByPk(userId, {
    include: [{ model: Area, through: { attributes: [] } }],
  });
}

export async function login(input: LoginInput): Promise<{ user: User; token: string }> {
  const user = await User.findOne({
    where: { username: input.username },
    include: [{ model: Area, through: { attributes: [] } }],
  });

  const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
  if (!user || !user.isActive || !passwordMatches) {
    throw new ApiError(401, "Invalid username or password");
  }

  const token = jwt.sign({ sub: String(user.id) }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });

  return { user, token };
}
