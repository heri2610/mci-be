import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from "sequelize-typescript";
import { Area } from "./area.model";
import { Employee } from "./employee.model";

@Table({
  tableName: "employee_area_mappings",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["employee_id", "area_id"] }],
})
export class EmployeeAreaMapping extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Employee)
  @Column({ type: DataType.INTEGER, allowNull: false, field: "employee_id" })
  declare employeeId: number;

  @ForeignKey(() => Area)
  @Column({ type: DataType.INTEGER, allowNull: false, field: "area_id" })
  declare areaId: number;

  @BelongsTo(() => Employee)
  declare employee: Employee;

  @BelongsTo(() => Area)
  declare area: Area;
}
