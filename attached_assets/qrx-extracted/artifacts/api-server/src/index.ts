import app from "./app";
import { logger } from "./lib/logger";
import { seedDefaultUsers } from "./lib/seed";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// Start listening immediately so health probes pass during startup.
// Seed runs in the background — it is non-fatal and idempotent.
app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }
  logger.info({ port }, "Server listening");

  seedDefaultUsers().catch((err) => {
    logger.warn({ err }, "Background seed failed (non-fatal)");
  });
});
