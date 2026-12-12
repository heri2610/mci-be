import { DataTypes, QueryInterface } from "sequelize";

export const name = "004-create-sunfish-queue-table";

export async function up(queryInterface: QueryInterface): Promise<void> {
  if (await queryInterface.tableExists("sunfish_attendance_queues")) return;

  await queryInterface.createTable("sunfish_attendance_queues", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true, allowNull: false },
    attendance_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "device_attendances", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    status: {
      type: DataTypes.ENUM("PENDING", "PROCESSING", "SENDED"),
      allowNull: false,
      defaultValue: "PENDING",
    },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    available_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    last_attempt_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });

  await queryInterface.addIndex("sunfish_attendance_queues", ["attendance_id"], {
    unique: true,
    name: "sunfish_attendance_queue_attendance_unique",
  });
  await queryInterface.addIndex("sunfish_attendance_queues", ["status", "available_at"], {
    name: "sunfish_attendance_queue_status_available",
  });
}
