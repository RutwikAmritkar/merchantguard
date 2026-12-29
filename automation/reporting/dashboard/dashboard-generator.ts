import fs from "node:fs";
import path from "node:path";
import type { ExecutionRecord } from "../models/execution-record.js";
import {
  analyzeTestFlakiness,
  computeExecutionMetrics,
} from "../analytics/reliability-analytics.js";
import {
  evaluateReleaseConfidence,
  type ReleaseGateEvaluation,
} from "../analytics/release-gate.js";
import {
  evaluateQuarantineRecommendations,
  type QuarantineRecommendation,
} from "../quarantine/quarantine-engine.js";

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function generateMarkdownSummary(
  record: ExecutionRecord,
  gate: ReleaseGateEvaluation,
  quarantine: readonly QuarantineRecommendation[],
): string {
  const lines: string[] = [
    `## MerchantGuard Reliability Summary — \`${record.executionId}\``,
    "",
    `- **Release Confidence Gate:** **${gate.decision}**`,
    `- **Target Environment:** \`${record.targetEnv}\``,
    `- **First-Attempt Pass Rate:** ${gate.metrics.firstAttemptPassRateFormatted}`,
    `- **Final Pass Rate:** ${gate.metrics.finalPassRateFormatted}`,
    `- **Retry Recovery Rate:** ${gate.metrics.retryRecoveryRateFormatted}`,
    `- **Tests:** ${record.summary.totalTests} total (${record.summary.passedFirstAttempt} first-pass, ${record.summary.passedAfterRetry} retry-recovered, ${record.summary.failed + record.summary.timedOut} failed, ${record.summary.skipped} skipped)`,
    "",
    "### Gate Reasons",
    ...gate.reasons.map((r) => `- ${r}`),
  ];

  if (gate.metrics.topFingerprints.length > 0) {
    lines.push("", "### Top Failure Fingerprints");
    for (const fp of gate.metrics.topFingerprints.slice(0, 5)) {
      lines.push(
        `- \`${fp.fingerprint}\` (${fp.category}, ${fp.count}x): ${fp.sampleMessage.slice(0, 140)}`,
      );
    }
  }

  if (quarantine.length > 0) {
    lines.push("", "### Advisory Quarantine Recommendations");
    for (const q of quarantine.slice(0, 10)) {
      lines.push(
        `- **${q.action}** \`[${q.projectName}] ${q.title}\` — ${q.reason} (expires ${q.expiresAt.slice(0, 10)})`,
      );
    }
  }

  return lines.join("\n");
}

export function generateReliabilityDashboardHtml(executions: readonly ExecutionRecord[]): string {
  const ordered = executions.slice().sort((a, b) => b.runTimestamp.localeCompare(a.runTimestamp));
  const latest = ordered[0];
  const metrics = computeExecutionMetrics(ordered);
  const flakiness = analyzeTestFlakiness(ordered);
  const quarantine = evaluateQuarantineRecommendations(flakiness);
  const gate = latest ? evaluateReleaseConfidence(latest) : null;

  const gateClass = gate ? gate.decision.toLowerCase().replace(/_/g, "-") : "incomplete";

  const categoryRows = Object.entries(metrics.categoryBreakdown)
    .filter(([, count]) => count > 0)
    .map(([cat, count]) => `<tr><td><code>${escapeHtml(cat)}</code></td><td>${count}</td></tr>`)
    .join("");

  const fingerprintRows = metrics.topFingerprints
    .map(
      (fp) =>
        `<tr><td><code>${escapeHtml(fp.fingerprint)}</code></td><td>${escapeHtml(fp.category)}</td><td>${fp.count}</td><td>${escapeHtml(fp.sampleMessage.slice(0, 160))}</td></tr>`,
    )
    .join("");

  const quarantineRows = quarantine
    .map(
      (q) =>
        `<tr><td>${escapeHtml(q.action)}</td><td>${escapeHtml(q.projectName)}</td><td>${escapeHtml(q.title)}</td><td>${escapeHtml(q.reason)}</td><td>${escapeHtml(q.expiresAt.slice(0, 10))}</td></tr>`,
    )
    .join("");

  const executionRows = ordered
    .slice(0, 20)
    .map((exec) => {
      const evalRes = evaluateReleaseConfidence(exec);
      return `<tr>
        <td><code>${escapeHtml(exec.executionId)}</code></td>
        <td>${escapeHtml(exec.runTimestamp)}</td>
        <td>${escapeHtml(exec.targetEnv)}</td>
        <td>${exec.summary.totalTests}</td>
        <td>${exec.summary.passedFirstAttempt}</td>
        <td>${exec.summary.passedAfterRetry}</td>
        <td>${exec.summary.failed + exec.summary.timedOut}</td>
        <td><span class="badge badge-${escapeHtml(evalRes.decision.toLowerCase().replace(/_/g, "-"))}">${escapeHtml(evalRes.decision)}</span></td>
      </tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MerchantGuard Reliability Dashboard</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 2rem; background: #0f172a; color: #e2e8f0; }
    h1, h2 { color: #f8fafc; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin: 1.5rem 0; }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 1rem; }
    .card .label { font-size: 0.85rem; color: #94a3b8; }
    .card .value { font-size: 1.5rem; font-weight: 700; margin-top: 0.25rem; }
    table { width: 100%; border-collapse: collapse; margin: 1rem 0 2rem; background: #1e293b; }
    th, td { border: 1px solid #334155; padding: 0.6rem 0.75rem; text-align: left; font-size: 0.9rem; }
    th { background: #0f172a; color: #cbd5e1; }
    .badge { padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; font-size: 0.8rem; }
    .badge-pass { background: #14532d; color: #86efac; }
    .badge-fail { background: #7f1d1d; color: #fca5a5; }
    .badge-review-required { background: #78350f; color: #fde68a; }
    .badge-environment-blocked, .badge-incomplete { background: #334155; color: #cbd5e1; }
  </style>
</head>
<body>
  <h1>MerchantGuard Reliability &amp; Failure Intelligence Dashboard</h1>
  <p>Generated at ${escapeHtml(new Date().toISOString())} | Latest Gate: <span class="badge badge-${escapeHtml(gateClass)}">${escapeHtml(gate?.decision ?? "NO_DATA")}</span></p>

  <div class="cards">
    <div class="card"><div class="label">Total Executions</div><div class="value">${metrics.totalExecutions}</div></div>
    <div class="card"><div class="label">First-Attempt Pass Rate</div><div class="value">${escapeHtml(metrics.firstAttemptPassRateFormatted)}</div></div>
    <div class="card"><div class="label">Final Pass Rate</div><div class="value">${escapeHtml(metrics.finalPassRateFormatted)}</div></div>
    <div class="card"><div class="label">Retry Recovery Rate</div><div class="value">${escapeHtml(metrics.retryRecoveryRateFormatted)}</div></div>
  </div>

  <h2>Failure Category Breakdown</h2>
  <table>
    <thead><tr><th>Category</th><th>Count</th></tr></thead>
    <tbody>${categoryRows || '<tr><td colspan="2">No failures recorded</td></tr>'}</tbody>
  </table>

  <h2>Top Failure Fingerprints</h2>
  <table>
    <thead><tr><th>Fingerprint</th><th>Category</th><th>Occurrences</th><th>Sample Message</th></tr></thead>
    <tbody>${fingerprintRows || '<tr><td colspan="4">No failure fingerprints recorded</td></tr>'}</tbody>
  </table>

  <h2>Advisory Quarantine Recommendations</h2>
  <table>
    <thead><tr><th>Action</th><th>Project</th><th>Test Title</th><th>Reason</th><th>Expires</th></tr></thead>
    <tbody>${quarantineRows || '<tr><td colspan="5">No quarantine candidates</td></tr>'}</tbody>
  </table>

  <h2>Recent Executions</h2>
  <table>
    <thead><tr><th>Execution ID</th><th>Timestamp</th><th>Env</th><th>Tests</th><th>1st Pass</th><th>Retry Pass</th><th>Failed</th><th>Gate</th></tr></thead>
    <tbody>${executionRows || '<tr><td colspan="8">No executions recorded</td></tr>'}</tbody>
  </table>
</body>
</html>`;
}

export function writeReliabilityDashboard(
  executions: readonly ExecutionRecord[],
  outputPath: string = "artifacts/dashboard/index.html",
): string {
  const resolved = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const html = generateReliabilityDashboardHtml(executions);
  fs.writeFileSync(resolved, html, "utf-8");
  return resolved;
}
