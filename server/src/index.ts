
import { createApp } from "./app";
import {
  connectDatabase,
  disconnectDatabase,
  sequelize,
} from "./config/database";
import { env } from "./config/env";

async function bootstrap(): Promise<void> {
  await connectDatabase();

  // Create database tables that do not exist yet.
  await sequelize.sync();

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(
      `Kauthik API listening on http://localhost:${env.PORT}${env.API_PREFIX}`,
    );
  });

  const shutdown = (signal: string): void => {
    console.log(`${signal} received, shutting down`);

    server.close(() => {
      void disconnectDatabase().finally(() => process.exit(0));
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

bootstrap().catch((error: unknown) => {
  console.error("Failed to start the API:", error);
  process.exit(1);
});
