import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import { Device } from "./device.model";

@Table({
  tableName: "device_stamps",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["device_id"] }],
})
export class DeviceStamp extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Device)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare deviceId: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare attlog: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare operlog: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare attphoto: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare biodata: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare idcard: number;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 0 })
  declare errorlog: number;

  @BelongsTo(() => Device)
  declare device: Device;
}
