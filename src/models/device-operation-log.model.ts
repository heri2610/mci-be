import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { Device } from "./device.model";

@Table({ tableName: "device_operation_logs", timestamps: true, underscored: true })
export class DeviceOperationLog extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Device)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare deviceId: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare deviceSn: string;

  @Column({ type: DataType.STRING(50), allowNull: true })
  declare operationType: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare description: string | null;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare rawData: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare whoPin: string | null;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare affectedPin: string | null;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare whoEmployeeId: number | null;

  @Column({ type: DataType.INTEGER, allowNull: true })
  declare affectedEmployeeId: number | null;

  @Column({ type: DataType.DATE, allowNull: true })
  declare eventTime: Date | null;

  @BelongsTo(() => Device)
  declare device: Device;
}
