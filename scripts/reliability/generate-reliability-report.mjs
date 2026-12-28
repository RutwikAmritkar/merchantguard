import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

// Allow Node 24 native TypeScript stripping to resolve NodeNext `.js` imports to `.ts` files.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith(".js") && context.parentURL?.startsWith("file:")) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const tsCandidate = path.resolve(parentDir, specifier.replace(/\.js$/, ".ts"));
      if (fs.existsSync(tsCandidate)) {
        return { url: pathToFileURL(tsCandidate).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});

const historyModule = await import("../../automation/reporting/history/history-store.ts");
const gateModule = await import("../../automation/reporting/analytics/release-gate.ts");
const analyticsModule = await import("../../automation/reporting/analytics/reliability-analytics.ts");
const quarantineModule = await import("../../automation/reporting/quarantine/quarantine-engine.ts");
const dashboardModule = await import("../../automation/reporting/dashboard/dashboard-generator.ts");

const args = process.argv.slice(2);

if (args.includes("--validate-history")) {
  const { store, warnings } = historyModule.loadHistoryStore();
  console.log(`History store valid: ${store.executions.length} execution(s).`);
  for (const w of warnings) {
    console.warn(`Warning: ${w}`);
  }
  process.exit(0);
}

if (args.includes("--prune")) {
  const idx = args.indexOf("--prune");
  const maxRunsArg = args[idx + 1] ? Number(args[idx + 1]) : undefined;
  const result = historyModule.pruneHistoryStore(
    historyModule.DEFAULT_HISTORY_FILE,
    Number.isFinite(maxRunsArg) ? maxRunsArg : undefined,
  );
  console.log(
    `Pruned history store: before=${result.beforeCount}, after=${result.afterCount}, removed=${result.removedCount}`,
  );
  process.exit(0);
}

const mergeIdx = args.indexOf("--merge-shards");
if (mergeIdx !== -1) {
  const shardDir = path.resolve(args[mergeIdx + 1] ?? historyModule.DEFAULT_RELIABILITY_DIR);
  const execId = args[mergeIdx + 2] ?? `merged-${Date.now()}`;
  const files = fs.existsSync(shardDir)
    ? fs
        .readdirSync(shardDir)
        .filter((f) => f.endsWith(".json") && f.includes("-shard-"))
        .map((f) => path.join(shardDir, f))
    : [];

  if (files.length === 0) {
    console.error(`No shard reliability JSON files found in '${shardDir}'.`);
    process.exit(1);
  }

  const merged = historyModule.mergeShardExecutions(files, execId);
  fs.writeFileSync(
    path.join(shardDir, `${execId}.json`),
    JSON.stringify(merged.mergedRecord, null, 2),
    "utf-8",
  );
  historyModule.appendExecutionToHistory(merged.mergedRecord);
  for (const w of merged.warnings) {
    console.warn(`Warning: ${w}`);
  }
  if (merged.missingShards.length > 0) {
    console.warn(`Missing shards detected: ${merged.missingShards.join(", ")}`);
  }
  console.log(`Merged ${files.length} shard(s) into '${execId}'.`);
}

const { store, warnings } = historyModule.loadHistoryStore();
for (const w of warnings) {
  console.warn(`Warning: ${w}`);
}

const dashboardPath = dashboardModule.writeReliabilityDashboard(store.executions);
console.log(`Dashboard written to '${dashboardPath}' (${store.executions.length} execution(s)).`);

const latest = store.executions
  .slice()
  .sort((a, b) => b.runTimestamp.localeCompare(a.runTimestamp))[0];

if (latest && !args.includes("--dashboard-only")) {
  const gate = gateModule.evaluateReleaseConfidence(latest);
  const flakiness = analyticsModule.analyzeTestFlakiness(store.executions);
  const quarantine = quarantineModule.evaluateQuarantineRecommendations(flakiness);
  const md = dashboardModule.generateMarkdownSummary(latest, gate, quarantine);

  const summaryDir = path.resolve("artifacts/summaries");
  fs.mkdirSync(summaryDir, { recursive: true });
  const latestMdPath = path.join(summaryDir, "latest.md");
  fs.writeFileSync(latestMdPath, md, "utf-8");

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`, "utf-8");
  }

  console.log(md);
}
