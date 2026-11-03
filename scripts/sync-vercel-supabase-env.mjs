import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mainRepo = process.env.RIMVIO_MAIN_REPO?.trim() || path.resolve(repoRoot, "..");
const sourcePath = path.join(mainRepo, "lib/supabase/rimvio-supabase-public.ts");
const source = fs.readFileSync(sourcePath, "utf8");
const url = source.match(/RIMVIO_SUPABASE_URL = "([^"]+)"/)?.[1];
const key = source.match(/RIMVIO_SUPABASE_ANON_KEY = "([^"]+)"/)?.[1];
if (!url || !key) {
  console.error("Could not parse Supabase public env from rimvio main repo");
  process.exit(1);
}

const scope = "--scope yong-s-projects17";
for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]) {
  try {
    execSync(`npx vercel env rm ${name} production ${scope} -y`, { stdio: "ignore" });
  } catch {
    /* not set */
  }
}

execSync(
  `npx vercel env add NEXT_PUBLIC_SUPABASE_URL --environment production ${scope} --value "${url}" --no-sensitive -y`,
  { stdio: "inherit" },
);
execSync(
  `npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY --environment production ${scope} --value "${key}" --no-sensitive -y`,
  { stdio: "inherit" },
);
console.log("Supabase env synced to rimvio-blank (production)");
