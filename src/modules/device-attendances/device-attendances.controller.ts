import { Request, Response } from "express";
import { deviceAttendancesService } from "./device-attendances.service";
import { listDeviceAttendancesSchema } from "./device-attendances.validation";

export async function listDeviceAttendancesController(request: Request, response: Response) {
  const query = listDeviceAttendancesSchema.parse(request.query);
  response.json({ success: true, data: await deviceAttendancesService.list(request.auth, query) });
}
