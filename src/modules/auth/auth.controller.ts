import { Request, Response } from "express";
import { env } from "../../config/env";
import { ACCESS_TOKEN_COOKIE } from "../../middlewares/auth.middleware";
import { ApiError } from "../../utils/api-error";
import { findUserWithAreas, login, serializeUser } from "./auth.service";
import { loginSchema } from "./auth.validation";

const sameSite = env.NODE_ENV === "production" ? ("none" as const) : ("lax" as const);

const cookieOptions = {
  httpOnly: true,
  sameSite,
  secure: env.NODE_ENV === "production",
  path: "/",
};

export async function loginController(request: Request, response: Response) {
  const input = loginSchema.parse(request.body);
  const result = await login(input);

  response.cookie(ACCESS_TOKEN_COOKIE, result.token, {
    ...cookieOptions,
  });
  response.json({ success: true, data: { user: serializeUser(result.user) } });
}

export async function meController(request: Request, response: Response) {
  if (!request.auth) throw new ApiError(401, "Authentication required");

  const user = await findUserWithAreas(request.auth.user.id);
  if (!user || !user.isActive) throw new ApiError(401, "Authentication required");

  response.json({ success: true, data: { user: serializeUser(user) } });
}

export function logoutController(_request: Request, response: Response) {
  response.clearCookie(ACCESS_TOKEN_COOKIE, cookieOptions);
  response.json({ success: true, message: "Logged out successfully" });
}
