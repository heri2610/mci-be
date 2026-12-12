import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { Device } from "./device.model";
import { Employee } from "./employee.model";

@Table({
  tableName: "device_employee_templates",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["device_id", "pin", "template_type", "fid"] }],
})
export class DeviceEmployeeTemplate extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Device)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare deviceId: number;

  @ForeignKey(() => Employee)
  @Column({ type: DataType.INTEGER, allowNull: true })
  declare employeeId: number | null;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare deviceSn: string;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare pin: string;

  @Column({ type: DataType.STRING(20), allowNull: false })
  declare templateType: string;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare fid: number;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare templateIndex: string | null;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare valid: number | null;

  @Column({ type: DataType.STRING(20), allowNull: true })
  declare duress: string | null;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare majorVer: string | null;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare minorVer: string | null;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare format: string | null;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare size: number | null;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare data: string;

  @BelongsTo(() => Device)
  declare device: Device;

  @BelongsTo(() => Employee)
  declare employee: Employee | null;
}
