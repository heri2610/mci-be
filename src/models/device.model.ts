import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  Table,
} from "sequelize-typescript";
import { Area } from "./area.model";
import { DeviceAttendance } from "./device-attendance.model";
import { DeviceCommand } from "./device-command.model";
import { DeviceEmployeeTemplate } from "./device-employee-template.model";
import { DeviceErrorLog } from "./device-error-log.model";
import { DeviceLog } from "./device-log.model";
import { DeviceOperationLog } from "./device-operation-log.model";
import { DeviceStamp } from "./device-stamp.model";

@Table({
  tableName: "devices",
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["device_sn"] }],
})
export class Device extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare deviceName: string | null;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare deviceSn: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare deviceIp: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare isRegistered: boolean;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare isAttendance: boolean;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 30 })
  declare heartbeat: number;

  @Column({ type: DataType.DATE, allowNull: true })
  declare lastHeartbeat: Date | null;

  @Column({ type: DataType.STRING(50), allowNull: true, defaultValue: "1" })
  declare transferMode: string | null;

  @Column({ type: DataType.STRING(50), allowNull: true, defaultValue: "1" })
  declare transferInterval: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true, defaultValue: "1" })
  declare transferTime: string | null;

  @Column({ type: DataType.STRING(50), allowNull: false, defaultValue: "7" })
  declare timezone: string;

  @Column({ type: DataType.JSON, allowNull: false, defaultValue: {} })
  declare deviceOption: Record<string, unknown>;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare firmwareVersion: string | null;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare totalEnrolledUser: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare totalEnrolledFingerprint: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare totalAttendanceRecord: number;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare fingerprintAlgorithmVersion: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare faceAlgorithmVersion: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare requiredFaceEnrollment: string | null;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare totalEnrolledFace: number;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare value10: string | null;

  @ForeignKey(() => Area)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare areaId: number | null;

  @BelongsTo(() => Area)
  declare area: Area | null;

  @HasMany(() => DeviceAttendance)
  declare attendances: DeviceAttendance[];

  @HasMany(() => DeviceCommand)
  declare commands: DeviceCommand[];

  @HasMany(() => DeviceEmployeeTemplate)
  declare templates: DeviceEmployeeTemplate[];

  @HasMany(() => DeviceErrorLog)
  declare errorLogs: DeviceErrorLog[];

  @HasMany(() => DeviceLog)
  declare logs: DeviceLog[];

  @HasMany(() => DeviceOperationLog)
  declare operationLogs: DeviceOperationLog[];

  @HasOne(() => DeviceStamp)
  declare stamp: DeviceStamp | null;
}
