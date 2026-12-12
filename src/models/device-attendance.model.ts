import { BelongsTo, Column, DataType, ForeignKey, HasMany, HasOne, Model, Table } from "sequelize-typescript";
import { Device } from "./device.model";
import { Employee } from "./employee.model";
import { SunfishAttendanceAttempt } from "./sunfish-attendance-attempt.model";
import { SunfishAttendanceQueue } from "./sunfish-attendance-queue.model";

@Table({
  tableName: "device_attendances",
  timestamps: true,
  underscored: true,
  indexes: [
    { unique: true, fields: ["device_id", "pin", "att_time"] },
    { fields: ["employee_id", "att_time"] },
    { fields: ["att_time"] },
  ],
})
export class DeviceAttendance extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Device)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare deviceId: number;

  @ForeignKey(() => Employee)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare employeeId: number | null;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare pin: string;

  @Column({ type: DataType.DATE, allowNull: false, field: "att_time" })
  declare attTime: Date;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare attStatus: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare verify: number;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare workCode: string | null;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare maskFlag: number;

  @Column({ type: DataType.FLOAT, allowNull: true })
  declare temperature: number | null;

  @BelongsTo(() => Device)
  declare device: Device;

  @BelongsTo(() => Employee)
  declare employee: Employee | null;

  @HasOne(() => SunfishAttendanceQueue)
  declare sunfishQueue: SunfishAttendanceQueue | null;

  @HasMany(() => SunfishAttendanceAttempt)
  declare sunfishAttempts: SunfishAttendanceAttempt[];
}
