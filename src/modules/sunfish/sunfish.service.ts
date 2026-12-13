import { Op } from "sequelize";
import sequelize from "../../config/database";
import { env } from "../../config/env";
import { getAreaScope, AuthContext } from "../../middlewares/auth.middleware";
import { Area } from "../../models/area.model";
import { Device } from "../../models/device.model";
import { DeviceAttendance } from "../../models/device-attendance.model";
import { Employee } from "../../models/employee.model";
import { Department } from "../../models/department.model";
import { SunfishAttendanceAttempt } from "../../models/sunfish-attendance-attempt.model";
import { SunfishAttendanceQueue, SunfishQueueStatus } from "../../models/sunfish-attendance-queue.model";
import { ApiError } from "../../utils/api-error";
import { QueueAttendanceInput } from "./sunfish.validation";

type AttendanceListStatus = "UNSENT" | "PENDING" | "PROCESSING" | "SENDED" | "FAILED" | "ALL";

function scopedDeviceInclude(auth: AuthContext | undefined, areaId?: number) {
  const scope = getAreaScope(auth);
  if (areaId && !scope.unrestricted && !scope.areaIds.includes(areaId)) throw new ApiError(403, "You do not have access to this area");
  const areaWhere = areaId ? { id: areaId } : scope.unrestricted ? undefined : { id: scope.areaIds };
  return [{ model: Area, required: Boolean(areaWhere), where: areaWhere }];
}

function attendanceIncludes(auth: AuthContext | undefined, areaId?: number, latestAttemptOnly = false, departmentId?: number) {
  const employeeInclude: Record<string, unknown> = { model: Employee, include: [Department] };
  if (departmentId !== undefined) {
    employeeInclude.where = { departmentId };
    employeeInclude.required = true;
  }
  return [
    employeeInclude,
    { model: Device, required: true, include: scopedDeviceInclude(auth, areaId) },
    { model: SunfishAttendanceQueue },
    { model: SunfishAttendanceAttempt, required: false, ...(latestAttemptOnly ? { where: { isLatest: true } } : {}) },
  ];
}

function attendanceWhere(input: QueueAttendanceInput) {
  const where: Record<string | symbol, unknown> = {};
  if (input.attendanceIds?.length) where.id = { [Op.in]: input.attendanceIds };
  if (input.deviceIds?.length) where.deviceId = { [Op.in]: input.deviceIds };
  if (input.employeeId !== undefined) where.employeeId = input.employeeId;
  if (input.from || input.to) where.attTime = { ...(input.from ? { [Op.gte]: input.from } : {}), ...(input.to ? { [Op.lte]: input.to } : {}) };
  return where;
}

function formatSunfishDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: env.SUNFISH_TIMEZONE,
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date).reduce<Record<string, string>>((result, part) => {
    result[part.type] = part.value;
    return result;
  }, {});
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
}

function parseJsonObject(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  if (typeof value !== "string") return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

function extractSunfishDetails(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap((item) => extractSunfishDetails(item));
  const object = parseJsonObject(value);
  if (object) return [object];
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed === value ? [] : extractSunfishDetails(parsed);
    } catch {
      return [];
    }
  }
  return [];
}

function detailValue(detail: Record<string, unknown> | null | undefined, key: string) {
  const value = detail?.[key];
  return value === null || value === undefined ? "" : String(value).trim();
}

function latestAttempt(attendance: DeviceAttendance) {
  return attendance.sunfishAttempts?.find((attempt) => attempt.isLatest) ?? null;
}

function isSelectedForQueue(mode: QueueAttendanceInput["mode"], attendance: DeviceAttendance) {
  const queue = attendance.sunfishQueue;
  const attempt = latestAttempt(attendance);
  if (mode === "ALL") return true;
  if (mode === "FAILED") return Boolean(attempt && !attempt.isSuccess);
  return !queue || queue.status === "PENDING";
}

function serializeAttempt(attempt: SunfishAttendanceAttempt | null) {
  if (!attempt) return null;
  return {
    id: attempt.id, attemptNo: attempt.attemptNo, isSuccess: attempt.isSuccess,
    transactionId: attempt.transactionId, sunfishId: attempt.sunfishId,
    parentStatus: attempt.parentStatus, parentResult: attempt.parentResult,
    detailStatus: attempt.detailStatus, message: attempt.message, detail: attempt.detail, createdAt: attempt.createdAt,
  };
}

function serializeQueue(queue: SunfishAttendanceQueue) {
  const attendance = queue.attendance;
  return {
    id: queue.id, attendanceId: queue.attendanceId, status: queue.status, attempts: queue.attempts,
    availableAt: queue.availableAt, lastAttemptAt: queue.lastAttemptAt,
    lastSunfishAttempt: attendance ? serializeAttempt(latestAttempt(attendance)) : null,
    attendance: attendance ? {
      id: attendance.id, pin: attendance.pin, attTime: attendance.attTime, attStatus: attendance.attStatus,
      verify: attendance.verify, workCode: attendance.workCode,
      device: attendance.device ? { id: attendance.device.id, deviceSn: attendance.device.deviceSn, deviceName: attendance.device.deviceName } : null,
      employee: attendance.employee ? { id: attendance.employee.id, employeeId: attendance.employee.employeeId, nik: attendance.employee.nik, name: attendance.employee.name, department: attendance.employee.department ? { id: attendance.employee.department.id, code: attendance.employee.department.code, name: attendance.employee.department.name } : null } : null,
    } : null,
  };
}

function serializeAttendance(attendance: DeviceAttendance, lastSuccess: SunfishAttendanceAttempt | null) {
  const queue = attendance.sunfishQueue;
  const attempt = latestAttempt(attendance);
  return {
    id: attendance.id, pin: attendance.pin, attTime: attendance.attTime, attStatus: attendance.attStatus,
    verify: attendance.verify, workCode: attendance.workCode,
    device: attendance.device ? { id: attendance.device.id, deviceSn: attendance.device.deviceSn, deviceName: attendance.device.deviceName, area: attendance.device.area ?? null } : null,
    employee: attendance.employee ? { id: attendance.employee.id, employeeId: attendance.employee.employeeId, nik: attendance.employee.nik, name: attendance.employee.name, department: attendance.employee.department ? { id: attendance.employee.department.id, code: attendance.employee.department.code, name: attendance.employee.department.name } : null } : null,
    sunfish: {
      queueStatus: queue?.status ?? "UNSENT",
      lastStatusSunfish: attempt?.detailStatus ?? null,
      lastAttempt: serializeAttempt(attempt),
      lastStatusSuccessSunfish: serializeAttempt(lastSuccess),
    },
  };
}

interface AttemptResult {
  attendance: DeviceAttendance;
  payload: Record<string, unknown> | null;
  success: boolean;
  transactionId: string | null;
  sunfishId: string | null;
  parentStatus: string | null;
  parentResult: string | null;
  detailStatus: string;
  message: string;
  detail: Record<string, unknown> | null;
  responseBody: string | null;
}

export class SunfishService {
  async enqueue(auth: AuthContext | undefined, input: QueueAttendanceInput) {
    const scope = getAreaScope(auth);
    if (!scope.unrestricted && scope.areaIds.length === 0) return { mode: input.mode, queued: 0, created: 0, requeued: 0 };
    return sequelize.transaction(async (transaction) => {
      const attendances = await DeviceAttendance.findAll({
        where: attendanceWhere(input), include: attendanceIncludes(auth, input.areaId, true, input.departmentId), order: [["id", "ASC"]], transaction,
      });
      const selected = attendances.filter((attendance) => isSelectedForQueue(input.mode, attendance));
      if (!selected.length) return { mode: input.mode, queued: 0, created: 0, requeued: 0 };
      const existing = await SunfishAttendanceQueue.findAll({ where: { attendanceId: { [Op.in]: selected.map((item) => item.id) } }, transaction });
      const existingByAttendanceId = new Map(existing.map((queue) => [queue.attendanceId, queue]));
      const now = new Date();
      let created = 0;
      let requeued = 0;
      for (const attendance of selected) {
        const queue = existingByAttendanceId.get(attendance.id);
        if (queue) {
          await queue.update({ status: "PENDING", availableAt: now }, { transaction });
          requeued += 1;
        } else {
          await SunfishAttendanceQueue.create({ attendanceId: attendance.id, status: "PENDING", availableAt: now }, { transaction });
          created += 1;
        }
      }
      return { mode: input.mode, queued: selected.length, created, requeued };
    });
  }

  async list(auth: AuthContext | undefined, page: number, limit: number, status?: SunfishQueueStatus) {
    const scope = getAreaScope(auth);
    if (!scope.unrestricted && scope.areaIds.length === 0) return { items: [], pagination: { page, limit, total: 0, totalPages: 0 } };
    const result = await SunfishAttendanceQueue.findAndCountAll({
      where: status ? { status } : undefined,
      include: [{ model: DeviceAttendance, required: true, include: [
        { model: Employee }, { model: Device, required: true, include: scopedDeviceInclude(auth) },
        { model: SunfishAttendanceAttempt, required: false, where: { isLatest: true } },
      ] }],
      distinct: true, order: [["id", "DESC"]], limit, offset: (page - 1) * limit,
    });
    return { items: result.rows.map(serializeQueue), pagination: { page, limit, total: result.count, totalPages: Math.ceil(result.count / limit) } };
  }

  async listAttendances(auth: AuthContext | undefined, page: number, limit: number, status: "UNSENT" | "PENDING" | "PROCESSING" | "SENDED" | "FAILED" | "ALL", areaId?: number, from?: Date, to?: Date, deviceId?: number, employeeId?: number, departmentId?: number) {
    const scope = getAreaScope(auth);
    if (!scope.unrestricted && scope.areaIds.length === 0) return { items: [], pagination: { page, limit, total: 0, totalPages: 0 } };
    const where: Record<string | symbol, unknown> = {};
    if (deviceId !== undefined) where.deviceId = deviceId;
    if (employeeId !== undefined) where.employeeId = employeeId;
    if (from || to) where.attTime = { ...(from ? { [Op.gte]: from } : {}), ...(to ? { [Op.lte]: to } : {}) };
    const queueInclude: Record<string, unknown> = { model: SunfishAttendanceQueue, required: false };
    const attemptInclude: Record<string, unknown> = { model: SunfishAttendanceAttempt, required: false, where: { isLatest: true } };
    if (status === "UNSENT") {
      where[Op.or] = [{ "$sunfishQueue.id$": null }, { "$sunfishQueue.status$": "PENDING" }];
    } else if (status === "FAILED") {
      attemptInclude.required = true;
      attemptInclude.where = { isLatest: true, isSuccess: false };
    } else if (status !== "ALL") {
      queueInclude.required = true;
      queueInclude.where = { status };
    }
    const result = await DeviceAttendance.findAndCountAll({
      where,
      include: [
        { model: Employee, include: [Department], ...(departmentId !== undefined ? { where: { departmentId }, required: true } : {}) }, { model: Device, required: true, include: scopedDeviceInclude(auth, areaId) }, queueInclude, attemptInclude,
      ],
      distinct: true, order: [["attTime", "DESC"], ["id", "DESC"]], limit, offset: (page - 1) * limit,
    });
    const ids = result.rows.map((item) => item.id);
    const successes = ids.length ? await SunfishAttendanceAttempt.findAll({ where: { attendanceId: { [Op.in]: ids }, isSuccess: true }, order: [["createdAt", "DESC"]] }) : [];
    const lastSuccess = new Map<number, SunfishAttendanceAttempt>();
    for (const attempt of successes) if (!lastSuccess.has(attempt.attendanceId)) lastSuccess.set(attempt.attendanceId, attempt);
    return { items: result.rows.map((item) => serializeAttendance(item, lastSuccess.get(item.id) ?? null)), pagination: { page, limit, total: result.count, totalPages: Math.ceil(result.count / limit) } };
  }

  async history(auth: AuthContext | undefined, attendanceId: number) {
    const attendance = await DeviceAttendance.findByPk(attendanceId, { include: [{ model: Device, required: true, include: scopedDeviceInclude(auth) }] });
    if (!attendance) throw new ApiError(404, "Attendance not found");
    const attempts = await SunfishAttendanceAttempt.findAll({ where: { attendanceId }, order: [["createdAt", "DESC"]] });
    return { attendanceId, items: attempts.map((attempt) => serializeAttempt(attempt)) };
  }

  async process(limit: number) {
    if (!env.SUNFISH_TOKEN) throw new ApiError(503, "Sunfish integration token is not configured");
    const claimed = await sequelize.transaction(async (transaction) => {
      const queues = await SunfishAttendanceQueue.findAll({
        where: { status: "PENDING", availableAt: { [Op.lte]: new Date() } }, include: [{ model: DeviceAttendance, include: [Device, Employee] }],
        order: [["id", "ASC"]], limit, transaction, lock: transaction.LOCK.UPDATE,
      });
      const now = new Date();
      for (const queue of queues) await queue.update({ status: "PROCESSING", attempts: queue.attempts + 1, lastAttemptAt: now }, { transaction });
      return queues;
    });
    if (!claimed.length) return { claimed: 0, sent: 0, failed: 0 };

    const invalid = claimed.filter((queue) => !queue.attendance.employee?.nik?.trim());
    const sendable = claimed.filter((queue) => queue.attendance.employee?.nik?.trim());
    const results: AttemptResult[] = invalid.map((queue) => ({
      attendance: queue.attendance, payload: null, success: false, transactionId: null, sunfishId: null,
      parentStatus: null, parentResult: null, detailStatus: "INVALID_ATTENDANCE", message: "Employee NIK is empty", detail: null, responseBody: null,
    }));

    if (sendable.length) {
      const payload = sendable.map((queue) => ({ attendanceid: queue.attendance.employee!.nik!.trim(), attend_date: formatSunfishDate(queue.attendance.attTime), geolocation: "0,0", status: queue.attendance.attStatus === 1 ? 1 : 0, id: queue.attendance.id }));
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), env.SUNFISH_TIMEOUT_MS);
      let responseBody = "";
      try {
        const response = await fetch(env.SUNFISH_URL, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ attendance: payload, company: env.SUNFISH_COMPANY, token: env.SUNFISH_TOKEN }), signal: controller.signal,
        });
        responseBody = await response.text();
        if (!response.ok) throw new Error(`Sunfish returned HTTP ${response.status}`);
        const responseData = parseJsonObject(responseBody) ?? {};
        const details = extractSunfishDetails(responseData.details);
        const transactionId = responseData.trxid === undefined ? null : String(responseData.trxid);
        const parentStatus = detailValue(responseData, "status").toUpperCase() || null;
        const parentResult = detailValue(responseData, "RESULT") || null;
        const dataDb = parseJsonObject(responseData.dataDb);
        const dataDbSunfishId = dataDb?.sunfishId === undefined ? null : String(dataDb.sunfishId);
        for (const queue of sendable) {
          const attendanceId = queue.attendance.employee!.nik!.trim();
          const attendDate = formatSunfishDate(queue.attendance.attTime);
          const detail = details.find((item) => detailValue(item, "id") === attendanceId && detailValue(item, "date") === attendDate) ?? null;
          const success = detailValue(detail, "status").toUpperCase() === "SUCCESS";
          const detailStatus = detail ? detailValue(detail, "status") : "NOT_FOUND";
          const sunfishId = detailValue(detail, "sunfishId") || dataDbSunfishId || detailValue(detail, "id") || transactionId;
          results.push({
            attendance: queue.attendance, payload: payload.find((item) => item.id === queue.attendance.id) ?? null, success,
            transactionId, sunfishId: sunfishId || null, parentStatus, parentResult, detailStatus,
            message: detailValue(detail, "message") || (success ? "Inserted Successfully" : parentResult || "Sunfish detail not found"), detail, responseBody,
          });
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        for (const queue of sendable) results.push({
          attendance: queue.attendance, payload: payload.find((item) => item.id === queue.attendance.id) ?? null, success: false,
          transactionId: null, sunfishId: null, parentStatus: "FALSE", parentResult: message, detailStatus: "REQUEST_FAILED", message, detail: null, responseBody: responseBody || null,
        });
      } finally {
        clearTimeout(timeout);
      }
    }

    await sequelize.transaction(async (transaction) => {
      for (const result of results) {
        await SunfishAttendanceAttempt.update({ isLatest: false }, { where: { attendanceId: result.attendance.id, isLatest: true }, transaction });
        const queue = claimed.find((item) => item.attendanceId === result.attendance.id)!;
        await SunfishAttendanceAttempt.create({
          attendanceId: result.attendance.id, attemptNo: queue.attempts, isLatest: true, isSuccess: result.success,
          transactionId: result.transactionId, sunfishId: result.sunfishId, parentStatus: result.parentStatus, parentResult: result.parentResult,
          detailStatus: result.detailStatus, message: result.message, requestPayload: result.payload, detail: result.detail,
          responseBody: result.responseBody?.slice(0, 60000) ?? null,
        }, { transaction });
      }
      await SunfishAttendanceQueue.update({ status: "SENDED" }, { where: { id: { [Op.in]: claimed.map((queue) => queue.id) }, status: "PROCESSING" }, transaction });
    });
    const sent = results.filter((result) => result.success).length;
    return { claimed: claimed.length, sent, failed: claimed.length - sent, trxid: results.find((result) => result.transactionId)?.transactionId ?? null };
  }
}

export const sunfishService = new SunfishService();
