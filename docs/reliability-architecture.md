# MerchantGuard Reliability & Failure Intelligence Architecture

## 1. Overview

Phase 8 transforms raw Playwright test execution results into structured, deterministic engineering intelligence without introducing external databases, message brokers, or LLM APIs. All components run locally and in GitHub Actions using TypeScript, Zod, and Playwright's native `Reporter` API.

---

## 2. Architecture Diagram

```mermaid
flowchart TB
    PW["Playwright Test Runner<br/>(UI / API / Hybrid / Advanced / Framework)"] -->|"onBegin / onTestEnd / onError / onEnd"| REP["ReliabilityReporter<br/>(automation/reporting/reporters/reliability.reporter.ts)"]

    REP --> ID["Identity & Attempt Normalizer<br/>(ExecutionId, TestId, Worker, Shard)"]
    REP --> DIAG["Diagnostic Context & Secret Sanitizer<br/>(automation/diagnostics/* + sanitizers/*)"]
    REP --> CLF["Deterministic Failure Classifier<br/>(Rule Precedence + Confidence)"]
    CLF --> FP["Normalized Failure Fingerprint<br/>(SHA-256 of normalized message + location)"]

    ID & DIAG & CLF & FP --> REC["Zod-Validated ExecutionRecord<br/>(schemaVersion: 1.0.0)"]

    REC -->|"Single run or shard output"| ART["artifacts/reliability/<executionId>.json"]
    ART -->|"Distributed shards"| MERGE["Shard History Aggregator<br/>(Missing-shard & consistency checks)"]
    ART --> HIST["Versioned Local History Store<br/>(artifacts/history/index.json + retention)"]
    MERGE --> HIST

    HIST --> ANL["Analytics & Flakiness Engine<br/>(First-pass, Final-pass, Retry-recovery, Trends)"]
    ANL --> QRN["Advisory Quarantine Engine<br/>(Rolling window thresholds + Expiry)"]
    ANL & QRN --> GATE["Release Confidence Gate<br/>(PASS / FAIL / REVIEW_REQUIRED / ENVIRONMENT_BLOCKED / INCOMPLETE)"]
    ANL & QRN & GATE --> DASH["Static Escaped HTML Dashboard<br/>(artifacts/dashboard/index.html)"]
    ANL & QRN & GATE --> CI["GitHub Actions Step Summary<br/>(artifacts/summaries/<executionId>.md)"]
```

---

## 3. Execution Sequence

```mermaid
sequenceDiagram
    participant Runner as Playwright Runner
    participant Reporter as ReliabilityReporter
    participant Classifier as FailureClassifier
    participant Sanitizer as SecretSanitizer
    participant History as HistoryStore
    participant Gate as ReleaseGate

    Runner->>Reporter: onBegin(config, suite)
    Note over Reporter: Initialize executionId, shard info, startTime
    loop Each Test Attempt
        Runner->>Reporter: onTestEnd(test, result)
        Reporter->>Sanitizer: sanitize(error, annotations, attachments)
        alt status !== expectedStatus
            Reporter->>Classifier: classifyFailure(context)
            Classifier-->>Reporter: category, confidence, ruleId
            Reporter->>Classifier: generateFailureFingerprint(normalized)
        end
        Reporter-->>Reporter: Record normalized AttemptRecord
    end
    Runner->>Reporter: onEnd(fullResult)
    Reporter->>Sanitizer: sanitize(ExecutionRecord)
    Reporter->>History: Persist artifacts/reliability/<id>.json
    opt Non-sharded run
        Reporter->>History: Append to artifacts/history/ (bounded retention)
        Reporter->>Gate: Evaluate ReleaseConfidenceGate
    end
```

---

## 4. Module Boundaries

- `automation/reporting/models/`: Zod schemas and TypeScript types (`ExecutionRecord`, `AttemptRecord`, `FailureCategory`, `ConfidenceLevel`, `QuarantineRecommendation`, `ReleaseGateDecision`).
- `automation/reporting/collectors/`: Execution identity, stable deterministic `testId` generation, and test/attempt normalization.
- `automation/reporting/classifiers/`: Deterministic rule-based failure classifier with explicit precedence (`ENVIRONMENT_OUTAGE` → `TEST_DATA_OR_STATE` → `AUTH_OR_SESSION` → `CONTRACT_OR_SCHEMA` → `FINANCIAL_ASSERTION` → `LOCATOR_OR_UI_CHANGE` → `TIMEOUT_OR_LATENCY` → `NETWORK_OR_TRANSIENT` → `UNKNOWN`).
- `automation/reporting/fingerprints/`: Dynamic value normalization (UUIDs, timestamps, account numbers, monetary amounts, ports) + deterministic SHA-256 fingerprint.
- `automation/reporting/sanitizers/`: Recursive secret/credential/cookie/token redaction and bounding for logs and HTML output.
- `automation/diagnostics/`: Bounded browser, API, financial mutation ambiguity, and artifact retention helpers.
- `automation/reporting/history/`: Versioned JSON history persistence, corruption quarantine, duplicate `executionId` protection, retention pruning, and distributed shard merger.
- `automation/reporting/analytics/`: Mathematical reliability metrics (zero-denominator safe `N/A`), flakiness classification (`RETRY_RECOVERED`, `HISTORICALLY_UNSTABLE`, `INSUFFICIENT_HISTORY`), and run-to-run comparison.
- `automation/reporting/quarantine/`: Advisory quarantine policy evaluator with owner/expiry tracking (never silently hides failures from release gates).
- `automation/reporting/dashboard/`: Standalone static HTML dashboard with strict HTML entity escaping (`escapeHtml`) and Markdown summary generator.
- `automation/reporting/reporters/`: Thin native Playwright `ReliabilityReporter` delegating all logic to the modules above.
