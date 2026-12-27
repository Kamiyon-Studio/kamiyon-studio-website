/**
 * Sanity Studio config — deployed via `pnpm sanity:deploy` to *.sanity.studio.
 * The Next.js Worker only redirects `/studio` → hosted Studio (see ADR-007).
 */

import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { apiVersion, dataset, projectId } from "./sanity/env";
import { schema } from "./sanity/schemaTypes";
import { SANITY_SINGLETON_TYPES } from "./sanity/schemaTypes/constants";
import { structure } from "./sanity/structure";

const fixedDocuments = new Set<string>([...SANITY_SINGLETON_TYPES, "service"]);

export default defineConfig({
  name: "kamiyon-studio",
  title: dataset === "production" ? "Kamiyon Studio · Live" : "Kamiyon Studio · Staging",
  // Hosted Studio is served at the root of *.sanity.studio
  basePath: "/",
  // projectId/dataset come from sanity/env.ts (static process.env + repo defaults).
  // Do not use dynamic process.env[key] — Sanity Vite will not inline those.
  projectId,
  dataset,
  auth: { loginMethod: "token" },
  schema: {
    ...schema,
    templates: templates => templates.filter(template => !fixedDocuments.has(template.schemaType)),
  },
  document: {
    actions: (actions, context) => fixedDocuments.has(context.schemaType)
      ? actions.filter(item => !["delete","duplicate","unpublish"].includes(item.action ?? ""))
      : actions,
  },
  plugins: [
    structureTool({ structure }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
