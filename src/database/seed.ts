import bcrypt from "bcryptjs";
import sequelize from "../config/database";
import { env } from "../config/env";
import { User } from "../models/user.model";

async function seed(): Promise<void> {
  const seedName = env.ADMIN_SEED_NAME;
  const seedUsername = env.ADMIN_SEED_USERNAME;
  const seedPassword = env.ADMIN_SEED_PASSWORD;
  if (!seedName || !seedUsername || !seedPassword) {
    throw new Error(
      "ADMIN_SEED_NAME, ADMIN_SEED_USERNAME, and ADMIN_SEED_PASSWORD are required for seeding",
    );
  }

  await sequelize.authenticate();
  const existingUser = await User.findOne({ where: { username: seedUsername } });
  if (existingUser) {
    console.log(`Seed skipped: user '${existingUser.username}' already exists`);
    return;
  }

  const passwordHash = await bcrypt.hash(seedPassword, 12);
  await User.create({
    name: seedName,
    username: seedUsername,
    passwordHash,
    role: "superadmin",
    isActive: true,
  });
  console.log(`Created superadmin '${seedUsername}'`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
