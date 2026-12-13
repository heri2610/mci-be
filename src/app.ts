import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env";
import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/users/users.routes";
import areaRoutes from "./modules/areas/areas.routes";
import departmentRoutes from "./modules/departments/departments.routes";
import employeeRoutes from "./modules/employees/employees.routes";
import dashboardRoutes from "./modules/dashboard/dashboard.routes";
import { errorMiddleware } from "./middlewares/error.middleware";
import deviceRoutes from "./modules/devices/devices.routes";
import deviceActionRoutes from "./modules/devices/actions/actions.routes";
import iclockRoutes from "./modules/devices/integrations/iclock.routes";
import sunfishRoutes from "./modules/sunfish/sunfish.routes";
import deviceAttendanceRoutes from "./modules/device-attendances/device-attendances.routes";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Luma API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/areas", areaRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/device-attendances", deviceAttendanceRoutes);
app.use("/api/device-actions", deviceActionRoutes);
app.use("/api/iclock", iclockRoutes);
app.use("/api/sunfish", sunfishRoutes);

app.use(errorMiddleware);

export default app;
