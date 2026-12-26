#!/usr/bin/env node
/**
 * Build the public website (landing pages only) into frontend/out.
 *
 *   NEXT_PUBLIC_BASE_PATH=/AstraSovereign npm run build:site
 *
 * The workbench routes are removed from the export: they need the on-premise
 * backend and would only show errors on a public host.
 */
import { spawnSync } from "node:child_process";
import { copyFileSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

const build = spawnSync("npx", ["next", "build"], {
  cwd: root,
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_PUBLIC_PUBLIC_SITE: "true", NEXT_PUBLIC_BASE_PATH: base },
});
if (build.status !== 0) process.exit(build.status ?? 1);

for (const route of ["admin", "cowork"]) rmSync(path.join(out, route), { recursive: true, force: true });

// Next.js leaves absolute url() paths in CSS alone, so the fonts need the prefix here.
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    return statSync(file).isDirectory() ? walk(file) : [file];
  });
}
for (const file of walk(out).filter((f) => f.endsWith(".css"))) {
  const css = readFileSync(file, "utf8");
  writeFileSync(file, css.replace(/url\((["']?)\/fonts\//g, `url($1${base}/fonts/`));
}

// Built on Windows, Next.js writes a page's preload data to __next.proof/__PAGE__.txt while the
// browser asks for __next.proof.__PAGE__.txt. Without it every link becomes a full page load.
for (const file of walk(out)) {
  const parts = path.relative(out, file).split(path.sep);
  const at = parts.findIndex((part) => part.startsWith("__next.") && !part.endsWith(".txt"));
  if (at >= 0) copyFileSync(file, path.join(out, ...parts.slice(0, at), parts.slice(at).join(".")));
}
writeFileSync(path.join(out, ".nojekyll"), "");
