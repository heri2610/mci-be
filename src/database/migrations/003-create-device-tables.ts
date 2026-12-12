import { DataTypes, QueryInterface } from "sequelize";

export const name = "003-create-device-tables";

const timestamps = {
  created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
};

export async function up(queryInterface: QueryInterface): Promise<void> {
  if (!(await queryInterface.tableExists("devices"))) {
    await queryInterface.createTable("devices", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_name: { type: DataTypes.STRING(255), allowNull: true },
      device_sn: { type: DataTypes.STRING(255), allowNull: false, unique: true },
      device_ip: { type: DataTypes.STRING(255), allowNull: true },
      is_registered: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      is_attendance: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      heartbeat: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
      last_heartbeat: { type: DataTypes.DATE, allowNull: true },
      transfer_mode: { type: DataTypes.STRING(50), allowNull: true, defaultValue: "1" },
      transfer_interval: { type: DataTypes.STRING(50), allowNull: true, defaultValue: "1" },
      transfer_time: { type: DataTypes.STRING(255), allowNull: true, defaultValue: "1" },
      timezone: { type: DataTypes.STRING(50), allowNull: false, defaultValue: "7" },
      device_option: { type: DataTypes.JSON, allowNull: false },
      firmware_version: { type: DataTypes.STRING(255), allowNull: true },
      total_enrolled_user: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      total_enrolled_fingerprint: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      total_attendance_record: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      fingerprint_algorithm_version: { type: DataTypes.STRING(255), allowNull: true },
      face_algorithm_version: { type: DataTypes.STRING(255), allowNull: true },
      required_face_enrollment: { type: DataTypes.STRING(255), allowNull: true },
      total_enrolled_face: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      value10: { type: DataTypes.STRING(255), allowNull: true },
      area_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "areas", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      deleted_at: { type: DataTypes.DATE, allowNull: true },
      ...timestamps,
    });
  }

  if (!(await queryInterface.tableExists("device_stamps"))) {
    await queryInterface.createTable("device_stamps", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_id: { type: DataTypes.INTEGER, allowNull: false, unique: true, references: { model: "devices", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
      attlog: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      operlog: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      attphoto: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      biodata: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      idcard: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      errorlog: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps,
    });
  }

  if (!(await queryInterface.tableExists("device_commands"))) {
    await queryInterface.createTable("device_commands", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: "devices", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
      device_sn: { type: DataTypes.STRING(255), allowNull: false },
      cmd: { type: DataTypes.TEXT, allowNull: false },
      status: { type: DataTypes.ENUM("UNEXECUTED", "EXECUTING", "DONE", "FAILED"), allowNull: false, defaultValue: "UNEXECUTED" },
      reply: { type: DataTypes.TEXT, allowNull: true },
      ...timestamps,
    });
  }

  if (!(await queryInterface.tableExists("device_attendances"))) {
    await queryInterface.createTable("device_attendances", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: "devices", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
      employee_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: "employees", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE" },
      pin: { type: DataTypes.STRING(100), allowNull: false },
      att_time: { type: DataTypes.DATE, allowNull: false },
      att_status: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      verify: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      work_code: { type: DataTypes.STRING(100), allowNull: true },
      mask_flag: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      temperature: { type: DataTypes.FLOAT, allowNull: true },
      ...timestamps,
    });
    await queryInterface.addIndex("device_attendances", ["device_id", "pin", "att_time"], { unique: true, name: "device_attendance_unique" });
    await queryInterface.addIndex("device_attendances", ["employee_id", "att_time"], { name: "device_attendance_employee_time" });
  }

  if (!(await queryInterface.tableExists("device_employee_templates"))) {
    await queryInterface.createTable("device_employee_templates", {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: "devices", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
      employee_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: "employees", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE" },
      device_sn: { type: DataTypes.STRING(255), allowNull: false },
      pin: { type: DataTypes.STRING(100), allowNull: false },
      template_type: { type: DataTypes.STRING(20), allowNull: false },
      fid: { type: DataTypes.INTEGER, allowNull: false },
      template_index: { type: DataTypes.STRING(50), allowNull: true },
      valid: { type: DataTypes.INTEGER, allowNull: true },
      duress: { type: DataTypes.STRING(20), allowNull: true },
      major_ver: { type: DataTypes.STRING(50), allowNull: true },
      minor_ver: { type: DataTypes.STRING(50), allowNull: true },
      format: { type: DataTypes.STRING(50), allowNull: true },
      size: { type: DataTypes.INTEGER, allowNull: true },
      data: { type: DataTypes.TEXT, allowNull: false },
      ...timestamps,
    });
    await queryInterface.addIndex("device_employee_templates", ["device_id", "pin", "template_type", "fid"], { unique: true, name: "device_template_unique" });
  }

  const simpleTables: Record<string, Record<string, any>> = {
    device_error_logs: {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: "devices", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
      device_sn: { type: DataTypes.STRING(255), allowNull: false }, error_code: { type: DataTypes.STRING(100), allowNull: true }, description: { type: DataTypes.STRING(255), allowNull: true }, error_message: { type: DataTypes.STRING(255), allowNull: true }, data_origin: { type: DataTypes.STRING(255), allowNull: true }, command_id: { type: DataTypes.STRING(100), allowNull: true }, additional: { type: DataTypes.TEXT, allowNull: true }, ...timestamps,
    },
    device_logs: {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: "devices", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
      device_sn: { type: DataTypes.STRING(255), allowNull: false }, content: { type: DataTypes.TEXT, allowNull: false }, timestamp: { type: DataTypes.DATE, allowNull: false }, return_value: { type: DataTypes.STRING(100), allowNull: true }, ...timestamps,
    },
    device_operation_logs: {
      id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
      device_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: "devices", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
      device_sn: { type: DataTypes.STRING(255), allowNull: false }, operation_type: { type: DataTypes.STRING(50), allowNull: true }, description: { type: DataTypes.STRING(255), allowNull: true }, raw_data: { type: DataTypes.TEXT, allowNull: false }, who_pin: { type: DataTypes.STRING(100), allowNull: true }, affected_pin: { type: DataTypes.STRING(100), allowNull: true }, who_employee_id: { type: DataTypes.INTEGER, allowNull: true }, affected_employee_id: { type: DataTypes.INTEGER, allowNull: true }, event_time: { type: DataTypes.DATE, allowNull: true }, ...timestamps,
    },
  };
  for (const [table, columns] of Object.entries(simpleTables)) {
    if (!(await queryInterface.tableExists(table))) await queryInterface.createTable(table, columns);
  }
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  for (const table of ["device_operation_logs", "device_logs", "device_error_logs", "device_employee_templates", "device_attendances", "device_commands", "device_stamps", "devices"]) {
    if (await queryInterface.tableExists(table)) await queryInterface.dropTable(table);
  }
}
