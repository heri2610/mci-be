import { Request, Response } from "express";
import { getAreaScope } from "../../middlewares/auth.middleware";
import { createArea, deleteArea, getArea, listAreas, updateArea } from "./areas.service";
import { areaIdSchema, createAreaSchema, listAreasSchema, updateAreaSchema } from "./areas.validation";

export async function listAreasController(request: Request, response: Response) {
  const query = listAreasSchema.parse(request.query);
  response.json({ success: true, data: await listAreas(request.auth, query.page, query.limit, query.search, query.sortBy, query.sortOrder) });
}

export async function getAreaController(request: Request, response: Response) {
  const { id } = areaIdSchema.parse(request.params);
  response.json({ success: true, data: { area: await getArea(request.auth, id) } });
}

export async function createAreaController(request: Request, response: Response) {
  response.status(201).json({ success: true, data: { area: await createArea(createAreaSchema.parse(request.body)) } });
}

export async function updateAreaController(request: Request, response: Response) {
  const { id } = areaIdSchema.parse(request.params);
  response.json({ success: true, data: { area: await updateArea(id, updateAreaSchema.parse(request.body)) } });
}

export async function deleteAreaController(request: Request, response: Response) {
  const { id } = areaIdSchema.parse(request.params);
  await deleteArea(id);
  response.json({ success: true, message: "Area deleted successfully" });
}
