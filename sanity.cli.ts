/**
 * Sanity CLI — `pnpm sanity:deploy` / `pnpm sanity schema extract`
 * https://www.sanity.io/docs/cli
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineCliConfig } from "sanity/cli";

import { projectId, dataset } from "./sanity/env";

const studioHost = dataset === "production" ? "kamiyon-web" : "kamiyon-web-staging";
const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineCliConfig({
  api: { projectId, dataset },
  studioHost,
  deployment: {
    appId: dataset === "production" ? "mcsutwxuosqmqhehsvntyx3i" : "n8xe9lvgsevsyotlps8ql2qd",
  },
  // Studio Vite does not read tsconfig paths; schema imports use `@/lib/...`.
  vite: {
    resolve: {
      alias: {
        "@": rootDir,
      },
    },
  },
});
