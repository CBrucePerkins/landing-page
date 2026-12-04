// Copies the optimizer used by the lesson schedule planner (the `highs`
// package: HiGHS compiled to WebAssembly) into public/, where the planner's
// web worker loads it. Runs before `dev` and `build`, so the served files
// always match the installed version.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const from = join(dirname(require.resolve("highs")), ".");
const to = join(process.cwd(), "public", "vendor", "highs");
mkdirSync(to, { recursive: true });
for (const file of ["highs.js", "highs.wasm"]) copyFileSync(join(from, file), join(to, file));
