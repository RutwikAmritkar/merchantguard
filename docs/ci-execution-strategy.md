# MerchantGuard — CI Execution Strategy & Branch Protection

| Category | Workflow | Trigger | Target | Workers | Retries |
| :--- | :--- | :--- | :--- | :---: | :---: |
| PR Validation | `pr-validation.yml` | `pull_request` / `push` (`main`) | Offline + Controlled HAR | 1 | 0 |
| Live Integration | `integration-tests.yml` | `workflow_dispatch` | Public ParaBank | 1 (max 2) | 0 |
| Cross-Browser | `cross-browser.yml` | `workflow_dispatch` | Public ParaBank (`max-parallel: 1`) | 1 | 0 |
| Distributed Shards | `distributed-tests.yml` | `workflow_dispatch` | Offline `framework` (2 shards) | 1/shard | 0 |
| Docker Validation | `docker-validation.yml` | `workflow_dispatch` / `Dockerfile` PR | Container (`v1.66.1-noble`) | 1 | 0 |

## Recommended Branch Protection (`main`)
- Require pull request before merging.
- Require status checks to pass: `Static Quality Gates & Offline Tests`, `Controlled HAR & Browser Checks`.
- Restrict force pushes and branch deletions.
- *(Note: Branch protection is documented here; repository settings were not modified.)*
