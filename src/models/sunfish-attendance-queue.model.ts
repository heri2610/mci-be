import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { DeviceAttendance } from "./device-attendance.model";

export const SUNFISH_QUEUE_STATUSES = ["PENDING", "PROCESSING", "SENDED"] as const;
export type SunfishQueueStatus = (typeof SUNFISH_QUEUE_STATUSES)[number];

@Table({
  tableName: "sunfish_attendance_queues",
  timestamps: true,
  underscored: true,
  indexes: [
    { unique: true, fields: ["attendance_id"] },
    { fields: ["status", "available_at"] },
  ],
})
export class SunfishAttendanceQueue extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => DeviceAttendance)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare attendanceId: number;

  @Column({
    type: DataType.ENUM(...SUNFISH_QUEUE_STATUSES),
    allowNull: false,
    defaultValue: "PENDING",
  })
  declare status: SunfishQueueStatus;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare attempts: number;

  @Column({ type: DataType.DATE, allowNull: false, defaultValue: DataType.NOW })
  declare availableAt: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  declare lastAttemptAt: Date | null;

  @BelongsTo(() => DeviceAttendance)
  declare attendance: DeviceAttendance;
}
