import { defineConfig } from "vite";
import type { Connect } from "vite";
const resources: Connect.NextHandleFunction = (req, res, next) => {
  if (/^\/(runtime|assets)\//.test(req.url || ""))
    res.setHeader("Access-Control-Allow-Origin", "*");
  next();
};
export default defineConfig({
  plugins: [
    {
      name: "preview-resources",
      configureServer(server) {
        server.middlewares.use(resources);
      },
      configurePreviewServer(server) {
        server.middlewares.use(resources);
      },
    },
  ],
});
