import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { Device } from "./device.model";

@Table({ tableName: "device_error_logs", timestamps: true, underscored: true })
export class DeviceErrorLog extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Device)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare deviceId: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare deviceSn: string;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare errorCode: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare description: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare errorMessage: string | null;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare dataOrigin: string | null;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare commandId: string | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare additional: string | null;

  @BelongsTo(() => Device)
  declare device: Device;
}
