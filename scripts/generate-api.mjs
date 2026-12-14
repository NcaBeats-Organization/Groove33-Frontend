import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function apiUrlFromEnvLocal() {
  const file = resolve(process.cwd(), ".env.local");
  if (!existsSync(file)) return null;

  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*NEXT_PUBLIC_API_URL\s*=\s*(.+?)\s*$/);
    if (match) return match[1].replace(/^["']|["']$/g, "");
  }
  return null;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL ??
  apiUrlFromEnvLocal() ??
  "http://localhost:8080"
).replace(/\/+$/, "");
const output = "lib/api/schema.d.ts";
const executable = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

execFileSync(
  executable,
  [
    "exec",
    "openapi-typescript",
    `${baseUrl}/v3/api-docs`,
    "-o",
    output,
  ],
  { stdio: "inherit" },
);

console.log(`OpenAPI generado desde ${baseUrl}/v3/api-docs → ${output}`);
