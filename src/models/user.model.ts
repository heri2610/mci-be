import {
  BelongsToMany,
  Column,
  DataType,
  HasMany,
  Model,
  Table,
} from "sequelize-typescript";
import { Area } from "./area.model";
import { UserAreaMapping } from "./user-area-mapping.model";

export const USER_ROLES = ["superadmin", "admin_area"] as const;
export type UserRole = (typeof USER_ROLES)[number];

@Table({
  tableName: "users",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["username"] }],
})
export class User extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(150), allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING(100), allowNull: false })
  declare username: string;

  @Column({ type: DataType.STRING(255), allowNull: false, field: "password_hash" })
  declare passwordHash: string;

  @Column({
    type: DataType.ENUM(...USER_ROLES),
    allowNull: false,
    defaultValue: "admin_area",
  })
  declare role: UserRole;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true, field: "is_active" })
  declare isActive: boolean;

  @BelongsToMany(() => Area, () => UserAreaMapping)
  declare areas: Area[];

  @HasMany(() => UserAreaMapping)
  declare areaMappings: UserAreaMapping[];
}
