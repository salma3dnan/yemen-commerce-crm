import { Pool } from "pg";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const localEnv = resolve(process.cwd(), ".env");
if (existsSync(localEnv)) process.loadEnvFile(localEnv);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgres://riwaq:riwaq_local_only@localhost:55432/riwaq_commerce",
  max: 12,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 4_000,
});
