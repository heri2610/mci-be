import { DataTypes, QueryTypes } from "sequelize";
import sequelize from "../config/database";
import * as initialRbacMigration from "./migrations/001-create-rbac-tables";
import * as masterDataMigration from "./migrations/002-create-master-data-tables";
import * as deviceMigration from "./migrations/003-create-device-tables";
import * as sunfishQueueMigration from "./migrations/004-create-sunfish-queue-table";
import * as sunfishAttemptMigration from "./migrations/005-create-sunfish-attempts-table";

const migrations = [initialRbacMigration, masterDataMigration, deviceMigration, sunfishQueueMigration, sunfishAttemptMigration];

interface MigrationRecord {
  name: string;
}

async function migrate(): Promise<void> {
  const queryInterface = sequelize.getQueryInterface();
  await sequelize.authenticate();

  if (!(await queryInterface.tableExists("SequelizeMeta"))) {
    await queryInterface.createTable("SequelizeMeta", {
      name: { type: DataTypes.STRING(255), allowNull: false, primaryKey: true },
      executed_at: { type: DataTypes.DATE, allowNull: false },
    });
  }

  const records = await sequelize.query<MigrationRecord>(
    "SELECT name FROM SequelizeMeta ORDER BY name ASC",
    { type: QueryTypes.SELECT },
  );
  const applied = new Set(records.map((record) => record.name));

  for (const migration of migrations) {
    if (applied.has(migration.name)) continue;

    await migration.up(queryInterface);
    await queryInterface.bulkInsert("SequelizeMeta", [
      { name: migration.name, executed_at: new Date() },
    ]);
    console.log(`Applied migration: ${migration.name}`);
  }
}

migrate()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
