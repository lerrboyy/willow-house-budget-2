// Willow House — hand-in program (main.ts).
// Copies app/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with buildDossier from the
// kit's vendor/makefun-frontend.ts. Outside the grader, the output
// directory is MAKEFUN_OUTPUT_DIR (default /output).
//
// The output directory itself is never removed — on the grader it is a
// mount point — only its contents are cleared before the fresh copy.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

async function handIn(): Promise<void> {
  const repoRoot = fileURLToPath(new URL(".", import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  mkdirSync(outDir, { recursive: true });
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }

  cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });
  cpSync(join(repoRoot, "screenshots"), join(outDir, "screenshots"), { recursive: true });

  const dossier = await buildDossier(outDir, { text_max_bytes: 163840 });
  writeFileSync(join(outDir, "dossier.json"), dossier);

  const size = typeof dossier === "string" ? Buffer.byteLength(dossier, "utf8") : dossier.byteLength;
  console.log("Willow House handed in to " + outDir + " — dossier.json " + size + " bytes.");
}

handIn().catch((err: unknown) => {
  console.error("hand-in failed:", err);
  process.exit(1);
});
