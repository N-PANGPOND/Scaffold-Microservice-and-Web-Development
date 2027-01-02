import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { config } from "../config";
import * as schema from "./schema";

export const sqlite = new Database(config.databasePath);
export const db = drizzle(sqlite, { schema });

export function checkDatabaseReady(): boolean {
  const row = sqlite.query("SELECT 1 AS ready").get() as { ready: number } | null;
  return row?.ready === 1;
}