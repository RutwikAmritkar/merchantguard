# Portfolio Framework Comparison: MerchantGuard vs. ShopFlow

MerchantGuard and [ShopFlow](https://github.com/RutwikAmritkar/shopflow-automation) are complementary flagship automation portfolios designed to demonstrate fluency across both major enterprise automation ecosystems without duplicating the same framework in two languages.

| Dimension | ShopFlow (Flagship #1) | MerchantGuard (Flagship #2) |
| --- | --- | --- |
| **Language** | Java | TypeScript (strict mode, `NodeNext`, `noUncheckedIndexedAccess`) |
| **Test Runner** | TestNG + Cucumber BDD | Native Playwright Test |
| **Browser Engine** | Selenium WebDriver + Selenium Grid | Playwright (Chromium, Firefox, WebKit) |
| **Driver / Context Lifecycle** | Explicit WebDriver lifecycle | Native isolated BrowserContexts & `storageState` |
| **Dependency Injection** | Cucumber / TestNG lifecycle | Native `test.extend()` composable fixtures |
| **API Testing** | REST Assured | Playwright `APIRequestContext` + Zod runtime schemas |
| **Synchronization** | Explicit WebDriverWait | Playwright auto-waiting & web-first assertions |
| **Parallel & Distributed** | TestNG + Selenium Grid | Playwright workers + `--shard` + Blob `merge-reports` |
| **Network & Fault Testing** | Proxy / external tooling | Native `page.route()`, mocking, aborting, HAR replay |
| **CI/CD & Containers** | Jenkins | GitHub Actions (5 workflows) + Playwright `Dockerfile` |
| **Business Domain** | E-commerce | Banking (ParaBank) with integer-cents reconciliation |
| **Failure Diagnostics** | Standard reports | Custom `ReliabilityReporter`, classifier, fingerprinter, Release Gate & HTML dashboard |
