import { DataTypes, QueryInterface } from "sequelize";

export const name = "005-create-sunfish-attempts-table";

export async function up(queryInterface: QueryInterface): Promise<void> {
  if (await queryInterface.tableExists("sunfish_attendance_queues")) {
    const queueDescription = await queryInterface.describeTable("sunfish_attendance_queues");
    if (String(queueDescription.status?.type ?? "").includes("FAILED")) {
      await queryInterface.sequelize.query("UPDATE sunfish_attendance_queues SET status = 'SENDED' WHERE status = 'FAILED'");
    }
    await queryInterface.changeColumn("sunfish_attendance_queues", "status", {
      type: DataTypes.ENUM("PENDING", "PROCESSING", "SENDED"),
      allowNull: false,
      defaultValue: "PENDING",
    });
  }

  if (await queryInterface.tableExists("sunfish_attendance_attempts")) return;

  await queryInterface.createTable("sunfish_attendance_attempts", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
    attendance_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "device_attendances", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    attempt_no: { type: DataTypes.INTEGER, allowNull: false },
    is_latest: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    is_success: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    transaction_id: { type: DataTypes.STRING(100), allowNull: true },
    sunfish_id: { type: DataTypes.STRING(100), allowNull: true },
    parent_status: { type: DataTypes.STRING(50), allowNull: true },
    parent_result: { type: DataTypes.STRING(100), allowNull: true },
    detail_status: { type: DataTypes.STRING(50), allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: true },
    request_payload: { type: DataTypes.JSON, allowNull: true },
    detail: { type: DataTypes.JSON, allowNull: true },
    response_body: { type: DataTypes.TEXT("long"), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex("sunfish_attendance_attempts", ["attendance_id", "is_latest"], {
    name: "sunfish_attendance_attempt_latest",
  });
  await queryInterface.addIndex("sunfish_attendance_attempts", ["attendance_id", "created_at"], {
    name: "sunfish_attendance_attempt_history",
  });
}
