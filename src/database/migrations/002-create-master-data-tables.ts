import { DataTypes, QueryInterface } from "sequelize";

export const name = "002-create-master-data-tables";

async function hasColumn(
  queryInterface: QueryInterface,
  tableName: string,
  columnName: string,
) {
  const description = await queryInterface.describeTable(tableName);
  return Boolean(description[columnName]);
}

export async function up(queryInterface: QueryInterface): Promise<void> {
  if (await queryInterface.tableExists("areas")) {
    if (!(await hasColumn(queryInterface, "areas", "description"))) {
      await queryInterface.addColumn("areas", "description", {
        type: DataTypes.TEXT,
        allowNull: true,
      });
    }
  } else {
    await queryInterface.createTable("areas", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(150), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: true },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });
  }

  if (!(await queryInterface.tableExists("departments"))) {
    await queryInterface.createTable("departments", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      name: { type: DataTypes.STRING(150), allowNull: false },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });
  }

  if (!(await queryInterface.tableExists("employees"))) {
    await queryInterface.createTable("employees", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      employee_id: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      name: { type: DataTypes.STRING(255), allowNull: true },
      dev_profile_picture: { type: DataTypes.TEXT, allowNull: true },
      dev_privilege: {
        type: DataTypes.ENUM("0", "2", "6", "10", "14"),
        allowNull: false,
        defaultValue: "0",
      },
      nik: { type: DataTypes.STRING(100), allowNull: true },
      department_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: "departments", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });
  }

  if (!(await queryInterface.tableExists("employee_area_mappings"))) {
    await queryInterface.createTable("employee_area_mappings", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      employee_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "employees", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      area_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: "areas", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    });
    await queryInterface.addIndex(
      "employee_area_mappings",
      ["employee_id", "area_id"],
      {
        unique: true,
        name: "employee_area_mappings_employee_id_area_id_unique",
      },
    );
  }
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  if (await queryInterface.tableExists("employee_area_mappings")) {
    await queryInterface.dropTable("employee_area_mappings");
  }
  if (await queryInterface.tableExists("employees"))
    await queryInterface.dropTable("employees");
  if (await queryInterface.tableExists("departments"))
    await queryInterface.dropTable("departments");
  if (
    (await queryInterface.tableExists("areas")) &&
    (await hasColumn(queryInterface, "areas", "description"))
  ) {
    await queryInterface.removeColumn("areas", "description");
  }
}
