import { Request, Response } from "express";
import { createUser, deactivateUser, getUser, listUsers, updateUser } from "./users.service";
import { createUserSchema, listUsersSchema, updateUserSchema, userIdSchema } from "./users.validation";

export async function listUsersController(request: Request, response: Response) {
  const { page, pageSize, search } = listUsersSchema.parse(request.query);
  response.json({ success: true, data: await listUsers(page, pageSize, search) });
}

export async function getUserController(request: Request, response: Response) {
  const { id } = userIdSchema.parse(request.params);
  response.json({ success: true, data: { user: await getUser(id) } });
}

export async function createUserController(request: Request, response: Response) {
  const input = createUserSchema.parse(request.body);
  response.status(201).json({ success: true, data: { user: await createUser(input) } });
}

export async function updateUserController(request: Request, response: Response) {
  const { id } = userIdSchema.parse(request.params);
  const input = updateUserSchema.parse(request.body);
  response.json({ success: true, data: { user: await updateUser(id, input, request.auth!.user.id) } });
}

export async function deleteUserController(request: Request, response: Response) {
  const { id } = userIdSchema.parse(request.params);
  await deactivateUser(id, request.auth!.user.id);
  response.json({ success: true, message: "User deactivated successfully" });
}
