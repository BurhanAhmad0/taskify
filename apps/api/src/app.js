// =============================
// App
// =============================
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { Response } from "./utils/response.js";
import { corsOptions } from "./config/cors.js";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import { errorMiddleware, notFoundMiddleware } from "./utils/error.js";
import { requestLogger } from "./middlewares/request-logger.middleware.js";

import authRoutes from "./modules/auth/auth.route.js";
import taskRoutes from "./modules/tasks/task.route.js";
import projectRoutes from "./modules/project/project.route.js";

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(requestLogger);
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());

// Returns the API and database connection status.
app.get("/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  const statusCode = isConnected ? 200 : 503;

  return res.status(statusCode).json(
    new Response(
      statusCode,
      isConnected ? "Server is healthy" : "Database unavailable",
      {
        server: "Ok",
        database: isConnected ? "Ok" : "Not Connected",
      },
    ),
  );
});

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/projects", projectRoutes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
// Configures the Express application and global API middleware.
