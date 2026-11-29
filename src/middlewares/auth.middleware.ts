import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { Area } from "../models/area.model";
import { User } from "../models/user.model";
import { env } from "../config/env";
import { ApiError } from "../utils/api-error";

export const ACCESS_TOKEN_COOKIE = "zk_access_token";

export interface AuthContext {
  user: User;
  areaIds: number[];
}

function readCookie(request: Request, name: string): string | undefined {
  const cookieHeader = request.headers.cookie;
  if (!cookieHeader) return undefined;

  const cookie = cookieHeader.split(";").find((part) => part.trim().startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.trim().slice(name.length + 1)) : undefined;
}

function readAccessToken(request: Request): string | undefined {
  const cookieToken = readCookie(request, ACCESS_TOKEN_COOKIE);
  if (cookieToken) return cookieToken;

  const authorization = request.headers.authorization;
  if (authorization?.startsWith("Bearer ")) {
    return authorization.slice("Bearer ".length).trim();
  }

  return undefined;
}

function getSubject(token: string): number {
  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Authentication required");
  }

  if (typeof payload !== "object" || typeof payload.sub !== "string") {
    throw new ApiError(401, "Authentication required");
  }

  const userId = Number(payload.sub);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new ApiError(401, "Authentication required");
  }

  return userId;
}

export async function authenticate(request: Request, _response: Response, next: NextFunction) {
  try {
    const token = readAccessToken(request);
    if (!token) throw new ApiError(401, "Authentication required");

    const user = await User.findByPk(getSubject(token), {
      include: [{ model: Area, through: { attributes: [] } }],
    });

    if (!user || !user.isActive) {
      throw new ApiError(401, "Authentication required");
    }

    request.auth = {
      user,
      areaIds: (user.areas ?? []).map((area) => area.id),
    };
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...roles: User["role"][]) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.auth) {
      next(new ApiError(401, "Authentication required"));
      return;
    }

    if (!roles.includes(request.auth.user.role)) {
      next(new ApiError(403, "You do not have permission to perform this action"));
      return;
    }

    next();
  };
}

export function canAccessArea(auth: AuthContext | undefined, areaId: number): boolean {
  return auth?.user.role === "superadmin" || Boolean(auth?.areaIds.includes(areaId));
}

export function getAreaScope(auth: AuthContext | undefined): { unrestricted: true } | { unrestricted: false; areaIds: number[] } {
  if (auth?.user.role === "superadmin") return { unrestricted: true };
  return { unrestricted: false, areaIds: auth?.areaIds ?? [] };
}
