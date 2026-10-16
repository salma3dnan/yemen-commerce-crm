const { randomBytes } = require("node:crypto");
const { existsSync, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");

const path = resolve(process.cwd(), ".env");
if (existsSync(path)) {
  console.log("Local API settings already exist; left them unchanged.");
  process.exit(0);
}
const body = [
  "DATABASE_URL=postgres://riwaq:riwaq_local_only@localhost:55432/riwaq_commerce",
  "API_PORT=4000",
  "WEB_ORIGIN=http://localhost:3000",
  `ADMIN_API_KEY=${randomBytes(32).toString("hex")}`,
  "",
].join("\n");
writeFileSync(path, body, { flag: "wx", mode: 0o600 });
console.log("Created apps/api/.env with a random local admin key. Keep it private and untracked.");
