import { spawnSync } from "node:child_process";

const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(npxCmd, ["playwright", "test", "--project=diagnostics"], {
  stdio: "inherit",
  env: {
    ...process.env,
    PW_DIAGNOSTIC_LAB: "true",
    MG_SKIP_HISTORY: "true",
  },
  shell: process.platform === "win32",
});

console.log(
  `\nDiagnostic lab finished with exit code ${result.status ?? 1} (expected non-zero when intentional failure demo is included).`,
);
process.exit(0);
