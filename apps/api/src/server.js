// =============================
// Server
// =============================
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { logger } from "./utils/logger.js";

// Connects to the database before starting the HTTP server.
async function startServer() {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      logger.info({ port: env.PORT }, "API server listening");
    });
  } catch (error) {
    logger.fatal({ err: error }, "API startup failed");
    process.exitCode = 1;
  }
}

startServer();
// Starts the database connection and HTTP listener.
