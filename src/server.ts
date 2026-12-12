import app from "./app";
import sequelize from "./config/database";
import { env } from "./config/env";
import { startSunfishScheduler } from "./modules/sunfish/sunfish.scheduler";

const PORT = env.PORT;

async function bootstrap(): Promise<void> {
  try {
    await sequelize.authenticate();

    console.log("MySQL connected successfully");

    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
      startSunfishScheduler();
    });
  } catch (error) {
    console.error("Application startup failed:", error);
    process.exit(1);
  }
}

bootstrap();
