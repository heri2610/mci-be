import { Request, Response } from "express";
import { deviceActionsService } from "./actions.service";
import { clearAdminSchema, clearLogSchema, downloadAttendancesSchema, downloadEmployeesSchema, enrollFingerprintSchema, rebootSchema, uploadEmployeesSchema } from "./actions.validation";

export async function rebootController(req: Request, res: Response) { res.status(201).json({ success: true, data: await deviceActionsService.reboot(rebootSchema.parse(req.body)) }); }
export async function clearLogController(req: Request, res: Response) { res.status(201).json({ success: true, data: await deviceActionsService.clearLog(clearLogSchema.parse(req.body)) }); }
export async function clearAdminController(req: Request, res: Response) { res.status(201).json({ success: true, data: await deviceActionsService.clearAdmin(clearAdminSchema.parse(req.body)) }); }
export async function downloadEmployeesController(req: Request, res: Response) { res.status(201).json({ success: true, data: await deviceActionsService.downloadEmployees(downloadEmployeesSchema.parse(req.body)) }); }
export async function downloadAttendancesController(req: Request, res: Response) { res.status(201).json({ success: true, data: await deviceActionsService.downloadAttendances(downloadAttendancesSchema.parse(req.body)) }); }
export async function enrollFingerprintController(req: Request, res: Response) { res.status(201).json({ success: true, data: await deviceActionsService.enrollFingerprint(enrollFingerprintSchema.parse(req.body)) }); }
export async function uploadEmployeesController(req: Request, res: Response) { res.status(201).json({ success: true, data: await deviceActionsService.uploadEmployees(uploadEmployeesSchema.parse(req.body)) }); }
