import { Request, Response } from "express";
import { deviceService } from "./devices.service";
import { deviceIdSchema, listDevicesSchema, updateDeviceSchema } from "./devices.validation";

export async function listDevicesController(req: Request, res: Response) { const q = listDevicesSchema.parse(req.query); res.json({ success: true, data: await deviceService.list(req.auth, q.page, q.limit, q.search, q.areaId, q.isRegistered, q.isAttendance) }); }
export async function getDeviceController(req: Request, res: Response) { const { id } = deviceIdSchema.parse(req.params); res.json({ success: true, data: { device: await deviceService.get(req.auth, id) } }); }
export async function updateDeviceController(req: Request, res: Response) { const { id } = deviceIdSchema.parse(req.params); res.json({ success: true, data: { device: await deviceService.update(req.auth, id, updateDeviceSchema.parse(req.body)) } }); }
export async function deleteDeviceController(req: Request, res: Response) { const { id } = deviceIdSchema.parse(req.params); await deviceService.remove(req.auth, id); res.json({ success: true, message: "Device deleted successfully" }); }
async function paginated(req: Request, res: Response, method: "logs" | "commands" | "errorLogs" | "operationLogs" | "templates") { const { id } = deviceIdSchema.parse(req.params); const q = listDevicesSchema.pick({ page: true, limit: true, search: true }).parse(req.query); res.json({ success: true, data: await deviceService[method](req.auth, id, q.page, q.limit, q.search) }); }
export const getDeviceLogsController = (req: Request, res: Response) => paginated(req, res, "logs");
export const getDeviceCommandsController = (req: Request, res: Response) => paginated(req, res, "commands");
export const getDeviceErrorLogsController = (req: Request, res: Response) => paginated(req, res, "errorLogs");
export const getDeviceOperationLogsController = (req: Request, res: Response) => paginated(req, res, "operationLogs");
export const getDeviceTemplatesController = (req: Request, res: Response) => paginated(req, res, "templates");
export async function getDeviceStampController(req: Request, res: Response) { const { id } = deviceIdSchema.parse(req.params); res.json({ success: true, data: { stamp: await deviceService.stamp(req.auth, id) } }); }
