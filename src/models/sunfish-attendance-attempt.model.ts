import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { DeviceAttendance } from "./device-attendance.model";

@Table({
  tableName: "sunfish_attendance_attempts",
  timestamps: true,
  underscored: true,
  indexes: [
    { fields: ["attendance_id", "is_latest"] },
    { fields: ["attendance_id", "created_at"] },
  ],
})
export class SunfishAttendanceAttempt extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => DeviceAttendance)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare attendanceId: number;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare attemptNo: number;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare isLatest: boolean;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare isSuccess: boolean;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare transactionId: string | null;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare sunfishId: string | null;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare parentStatus: string | null;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare parentResult: string | null;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare detailStatus: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare message: string | null;

  @Column({ type: DataType.JSON, allowNull: true })
  declare requestPayload: Record<string, unknown> | null;

  @Column({ type: DataType.JSON, allowNull: true })
  declare detail: Record<string, unknown> | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare responseBody: string | null;

  @BelongsTo(() => DeviceAttendance)
  declare attendance: DeviceAttendance;
}
