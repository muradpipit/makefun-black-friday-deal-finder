// Deal Beacon — a Black Friday deal finder. Node 22, standard library only.
//
// The site is plain static files in app/ (index.html, ES modules, CSS, no build step): it runs from
// its own files and loads nothing over the network, and each deal links out to its store. This program
// hands it in: it copies app/ and screenshots/ from beside this file to the output directory and writes
// dossier.json there, the summary the competition reads (the screenshots, the first load's files and bytes,
// and the source), with the vendored make.fun library. vendor/makefun-frontend.ts is the kit's copy,
// unchanged: the scorer requires dossier.json to be byte for byte what its own copy writes.
//
// The output directory is MAKEFUN_OUTPUT_DIR outside the grader, and /output inside it.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse an entry the scorer
// would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and
// dossier.json).
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function outputDir() {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function copyTree(from, to) {
  if (!existsSync(from)) return;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function handIn(repoDir, outDir) {
  mkdirSync(outDir, { recursive: true });
  copyTree(join(repoDir, "app"), join(outDir, "app"));
  copyTree(join(repoDir, "screenshots"), join(outDir, "screenshots"));
  writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, DOSSIER_OPTIONS));
}

const repoDir = fileURLToPath(new URL(".", import.meta.url));
handIn(repoDir, outputDir());
