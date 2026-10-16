import { readFile, readdir } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { pool } from "./pool";

async function migrate() {
  const directory=resolve(process.cwd(),"../../db/migrations");
  const files=(await readdir(directory)).filter(file=>extname(file)===".sql").sort();
  const client = await pool.connect();
  try {
    await client.query("CREATE TABLE IF NOT EXISTS schema_migrations(version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
    for(const file of files){
      const version=file.slice(0,-4);
      const exists=await client.query("SELECT 1 FROM schema_migrations WHERE version=$1",[version]);
      if(exists.rowCount) continue;
      const sql=await readFile(resolve(directory,file),"utf8");
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(2026101701)");
    await client.query(sql);
      await client.query("INSERT INTO schema_migrations(version) VALUES($1) ON CONFLICT DO NOTHING",[version]);
    await client.query("COMMIT");
      console.log(`Migration ${version} applied`);
    }
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}
void migrate().catch((error) => { console.error(error); process.exitCode = 1; });
