import { app } from "./app";
import { config } from "./config";

app.listen(config.port);

console.log(
  `[${config.service}] running at http://localhost:${config.port}`
);