import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from "sequelize-typescript";
import { Area } from "./area.model";
import { Department } from "./department.model";
import { EmployeeAreaMapping } from "./employee-area-mapping.model";
import { DeviceAttendance } from "./device-attendance.model";
import { DeviceEmployeeTemplate } from "./device-employee-template.model";

export const DEVICE_PRIVILEGES = ["0", "2", "6", "10", "14"] as const;
export type DevicePrivilege = (typeof DEVICE_PRIVILEGES)[number];

@Table({
  tableName: "employees",
  timestamps: true,
  underscored: true,
  indexes: [{ unique: true, fields: ["employee_id"] }],
})
export class Employee extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(100), allowNull: false, field: "employee_id" })
  declare employeeId: string;

  @Column({ type: DataType.STRING(255), allowNull: true })
  declare name: string | null;

  @Column({ type: DataType.TEXT, allowNull: true, field: "dev_profile_picture" })
  declare devProfilePicture: string | null;

  @Column({
    type: DataType.ENUM(...DEVICE_PRIVILEGES),
    allowNull: false,
    defaultValue: "0",
    field: "dev_privilege",
  })
  declare devPrivilege: DevicePrivilege;

  @Column({ type: DataType.STRING(100), allowNull: true })
  declare nik: string | null;

  @ForeignKey(() => Department)
  @Column({ type: DataType.INTEGER, allowNull: true, field: "department_id" })
  declare departmentId: number | null;

  @BelongsTo(() => Department)
  declare department: Department | null;

  @BelongsToMany(() => Area, () => EmployeeAreaMapping)
  declare areas: Area[];

  @HasMany(() => DeviceAttendance)
  declare deviceAttendances: DeviceAttendance[];

  @HasMany(() => DeviceEmployeeTemplate)
  declare deviceTemplates: DeviceEmployeeTemplate[];
}
