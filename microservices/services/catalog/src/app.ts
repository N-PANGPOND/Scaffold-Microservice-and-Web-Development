import { Elysia } from "elysia";
import { config } from "./config";
import { checkDatabaseReady } from "./db/client";

export const app = new Elysia()
    .get("/health", ({ set }) => {
      const ready = checkDatabaseReady();
        
      if (!ready) {
        set.status = 503;
        return {
          status: "error",
          service: config.service,
          database: config.databasePath,
        };
      }
      return {
        status: "ok",
        service: config.service,
        database: config.databasePath,
      };
    });