import { Request, Response } from "express";
import { ApiError } from "../../utils/api-error";
import { sunfishService } from "./sunfish.service";
import { listAttendanceSchema, listQueueSchema, processQueueSchema, queueAttendanceSchema } from "./sunfish.validation";

export async function enqueueAttendanceController(req: Request, res: Response) {
  const data = await sunfishService.enqueue(req.auth, queueAttendanceSchema.parse(req.body));
  res.status(202).json({ success: true, data, message: "Attendance berhasil dimasukkan ke antrean Sunfish" });
}

export async function listQueueController(req: Request, res: Response) {
  const query = listQueueSchema.parse(req.query);
  res.json({ success: true, data: await sunfishService.list(req.auth, query.page, query.limit, query.status) });
}

export async function listAttendancesController(req: Request, res: Response) {
  const query = listAttendanceSchema.parse(req.query);
  res.json({
    success: true,
    data: await sunfishService.listAttendances(req.auth, query.page, query.limit, query.status, query.areaId, query.from, query.to, query.deviceId, query.employeeId, query.departmentId),
  });
}

export async function attendanceHistoryController(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new ApiError(400, "Invalid attendance id");
  res.json({ success: true, data: await sunfishService.history(req.auth, id) });
}

export async function processQueueController(req: Request, res: Response) {
  const { limit } = processQueueSchema.parse(req.body ?? {});
  res.json({ success: true, data: await sunfishService.process(limit) });
}
