import "reflect-metadata";
import { Sequelize } from "sequelize-typescript";
import { env } from "./env";
import { Area } from "../models/area.model";
import { User } from "../models/user.model";
import { UserAreaMapping } from "../models/user-area-mapping.model";
import { Department } from "../models/department.model";
import { Employee } from "../models/employee.model";
import { EmployeeAreaMapping } from "../models/employee-area-mapping.model";
import { Device } from "../models/device.model";
import { DeviceAttendance } from "../models/device-attendance.model";
import { DeviceCommand } from "../models/device-command.model";
import { DeviceEmployeeTemplate } from "../models/device-employee-template.model";
import { DeviceErrorLog } from "../models/device-error-log.model";
import { DeviceLog } from "../models/device-log.model";
import { DeviceOperationLog } from "../models/device-operation-log.model";
import { DeviceStamp } from "../models/device-stamp.model";
import { SunfishAttendanceQueue } from "../models/sunfish-attendance-queue.model";
import { SunfishAttendanceAttempt } from "../models/sunfish-attendance-attempt.model";

const sequelize = new Sequelize({
  database: env.DB_NAME,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  host: env.DB_HOST,
  port: env.DB_PORT,
  dialect: "mysql",
  models: [
    User,
    Area,
    UserAreaMapping,
    Department,
    Employee,
    EmployeeAreaMapping,
    Device,
    DeviceAttendance,
    DeviceCommand,
    DeviceEmployeeTemplate,
    DeviceErrorLog,
    DeviceLog,
    DeviceOperationLog,
    DeviceStamp,
    SunfishAttendanceQueue,
    SunfishAttendanceAttempt,
  ],
  logging: env.NODE_ENV === "development" ? console.log : false,

  timezone: "+07:00",

  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

export default sequelize;
