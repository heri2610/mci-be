import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { Device } from "./device.model";

@Table({ tableName: "device_logs", timestamps: true, underscored: true })
export class DeviceLog extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Device)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare deviceId: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare deviceSn: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare content: string;

  @Column({ type: DataType.DATE, allowNull: false })
  declare timestamp: Date;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare returnValue: string | null;

  @BelongsTo(() => Device)
  declare device: Device;
}
