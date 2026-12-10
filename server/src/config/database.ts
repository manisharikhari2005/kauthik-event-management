import { Sequelize } from "sequelize";
import { env } from "./env";

/**
 * Single Sequelize instance for the whole process.
 * Models are defined against this instance; they must not create their own.
 */
export const sequelize = new Sequelize({
  dialect: "postgres",
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  logging: env.DB_LOGGING ? (message) => console.log(`[sql] ${message}`) : false,
  define: {
    underscored: true,
    timestamps: true,
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30_000,
    idle: 10_000,
  },
});

/** Opens the connection pool and fails fast on a bad configuration. */
export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
}

/** Closes the pool during shutdown. */
export async function disconnectDatabase(): Promise<void> {
  await sequelize.close();
}
