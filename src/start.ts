import serve from "@fastify/static";
import { resolve } from "node:path";
import { createApi } from "./server.ts";
const api = createApi(process.env.DB_PATH ?? "roster.db");
await api.register(serve, { root: resolve("dist") });
const url = await api.listen({
  port: Number(process.env.PORT ?? 4105),
  host: "127.0.0.1",
});
console.log("Shiftweave is ready at " + url);

if (api.setupKey && process.env.SHOW_SETUP_CODE === "1")
  console.log(
    "Activate admin within 30 minutes using this private code (restart to renew): " +
      api.setupKey,
  );
