import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Area } from "./area.model";
import { User } from "./user.model";

@Table({
  tableName: "user_area_mappings",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["user_id", "area_id"] }],
})
export class UserAreaMapping extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false, field: "user_id" })
  declare userId: number;

  @ForeignKey(() => Area)
  @Column({ type: DataType.INTEGER, allowNull: false, field: "area_id" })
  declare areaId: number;

  @BelongsTo(() => User)
  declare user: User;

  @BelongsTo(() => Area)
  declare area: Area;
}
