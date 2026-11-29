import app from "./app";
import sequelize from "./config/database";
import { env } from "./config/env";

const PORT = env.PORT;

async function bootstrap(): Promise<void> {
  try {
    await sequelize.authenticate();

    console.log("MySQL connected successfully");

    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Application startup failed:", error);
    process.exit(1);
  }
}

bootstrap();
