import { Column, DataType, HasMany, Model, Table } from "sequelize-typescript";
import { Employee } from "./employee.model";

@Table({
  tableName: "departments",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["code"] }],
})
export class Department extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare code: string;

  @Column({ type: DataType.STRING(150), allowNull: false })
  declare name: string;

  @HasMany(() => Employee)
  declare employees: Employee[];
}
