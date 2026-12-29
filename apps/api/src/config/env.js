// =============================
// Env
// =============================
import "dotenv/config";

const nodeEnv = process.env.NODE_ENV?.trim() || "development";

// Parses and validates the server port from the environment.
const parsePort = (value) => {
  const port = Number(value ?? 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }

  return port;
};

// Parses and validates the configured CORS origin.
const parseOrigin = (value) => {
  const origin =
    value ?? (nodeEnv === "production" ? undefined : "http://localhost:5173");
  if (!origin) {
    throw new Error("CORS_ORIGIN must be set in production.");
  }

  let parsedOrigin;

  try {
    parsedOrigin = new URL(origin);
  } catch {
    throw new Error("CORS_ORIGIN must be a valid URL origin.");
  }

  if (
    !/^https?:$/.test(parsedOrigin.protocol) ||
    parsedOrigin.origin !== origin
  ) {
    throw new Error(
      "CORS_ORIGIN must be an HTTP or HTTPS origin without a path.",
    );
  }

  return parsedOrigin.origin;
};

// Parses and validates the MongoDB connection URI.
const parseMongoUri = (value) => {
  const uri =
    value ||
    (nodeEnv === "production"
      ? undefined
      : "mongodb://localhost:27017/task_db");
  if (!uri) {
    throw new Error("MONGODB_URI must be set in production.");
  }

  let parsedUri;

  try {
    parsedUri = new URL(uri);
  } catch {
    throw new Error("MONGODB_URI must be a valid MongoDB connection URI.");
  }

  if (
    !["mongodb:", "mongodb+srv:"].includes(parsedUri.protocol) ||
    !parsedUri.hostname
  ) {
    throw new Error(
      "MONGODB_URI must use the mongodb:// or mongodb+srv:// protocol.",
    );
  }

  return uri;
};

// Reads a required non-empty secret from the environment.
const requireSecret = (name) => {
  const secret = process.env[name]?.trim();

  if (!secret) {
    throw new Error(`${name} must be set in the environment.`);
  }

  if (nodeEnv === "production" && Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(`${name} must contain at least 32 bytes in production.`);
  }

  return secret;
};

const parseBcryptSaltRounds = (value) => {
  if (value === undefined || value.trim() === "") {
    return 10;
  }

  const rounds = Number(value);
  if (!Number.isInteger(rounds) || rounds < 10 || rounds > 16) {
    throw new Error("BCRYPT_SALT_ROUNDS must be an integer between 10 and 16.");
  }

  return rounds;
};

const parseLogLevel = (value) => {
  const level = value?.trim() || "info";
  if (
    !["fatal", "error", "warn", "info", "debug", "trace", "silent"].includes(
      level,
    )
  ) {
    throw new Error("LOG_LEVEL must be a supported Pino log level.");
  }

  return level;
};

const jwtAccessSecret = requireSecret("JWT_ACCESS_SECRET");
const jwtRefreshSecret = requireSecret("JWT_REFRESH_SECRET");
if (nodeEnv === "production" && jwtAccessSecret === jwtRefreshSecret) {
  throw new Error(
    "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must differ in production.",
  );
}

export const env = {
  PORT: parsePort(process.env.PORT),
  MONGODB_URI: parseMongoUri(process.env.MONGODB_URI?.trim()),
  CORS_ORIGIN: parseOrigin(process.env.CORS_ORIGIN?.trim()),
  JWT_ACCESS_SECRET: jwtAccessSecret,
  JWT_REFRESH_SECRET: jwtRefreshSecret,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN?.trim() || "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN?.trim() || "7d",
  BCRYPT_SALT_ROUNDS: parseBcryptSaltRounds(process.env.BCRYPT_SALT_ROUNDS),
  LOG_LEVEL: parseLogLevel(process.env.LOG_LEVEL),
  NODE_ENV: nodeEnv,
  COOKIE_EXPIRES_IN: process.env.COOKIE_EXPIRES_IN?.trim() || "15m",
};
// Loads, validates, and exports environment configuration.
