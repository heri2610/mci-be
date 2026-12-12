import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { Device } from "./device.model";

export const DEVICE_COMMAND_STATUSES = ["UNEXECUTED", "EXECUTING", "DONE", "FAILED"] as const;
export type DeviceCommandStatus = (typeof DEVICE_COMMAND_STATUSES)[number];

@Table({ tableName: "device_commands", timestamps: true, underscored: true })
export class DeviceCommand extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Device)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare deviceId: number;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare deviceSn: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare cmd: string;

  @Column({
    type: DataType.ENUM(...DEVICE_COMMAND_STATUSES),
    allowNull: false,
    defaultValue: "UNEXECUTED",
  })
  declare status: DeviceCommandStatus;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare reply: string | null;

  @BelongsTo(() => Device)
  declare device: Device;
}
