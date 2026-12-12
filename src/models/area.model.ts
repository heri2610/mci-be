import {
  BelongsToMany,
  Column,
  DataType,
  HasMany,
  Model,
  Table,
} from "sequelize-typescript";
import { User } from "./user.model";
import { UserAreaMapping } from "./user-area-mapping.model";
import { Employee } from "./employee.model";
import { EmployeeAreaMapping } from "./employee-area-mapping.model";
import { Device } from "./device.model";

@Table({
  tableName: "areas",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["code"] }],
})
export class Area extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare code: string;

  @Column({ type: DataType.STRING(150), allowNull: false })
  declare name: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare description: string | null;

  @BelongsToMany(() => User, () => UserAreaMapping)
  declare users: User[];

  @BelongsToMany(() => Employee, () => EmployeeAreaMapping)
  declare employees: Employee[];

  @HasMany(() => Device)
  declare devices: Device[];
}
