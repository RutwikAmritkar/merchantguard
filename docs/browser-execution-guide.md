# MerchantGuard — Browser Execution Guide (Windows PowerShell)

> On Windows PowerShell with restricted script execution policy, use `npm.cmd` and `npx.cmd`.

## 1. Offline Framework Utility Tests (No App / No Browser Required)
```powershell
npm.cmd run test:framework
```

## 2. Playwright Test Discovery
```powershell
npx.cmd playwright test --list
```

## 3. Running Against a Live Local Stack
Start the backend and frontend in separate terminals (or set `START_WEBSERVER=true`):
```powershell
npm.cmd run dev
```

| Scenario | Command |
| :--- | :--- |
| Headed Chromium (UI Smoke) | `npm.cmd run test:headed` |
| Headless Chromium (UI + Hybrid) | `npm.cmd run test:chromium` |
| Individual Test File | `npx.cmd playwright test automation/tests/ui/smoke.spec.ts --project=chromium --headed` |
| Individual Test by Title | `npx.cmd playwright test -g "logs in with valid synthetic credentials" --project=chromium --headed` |
| UI Smoke Only | `npm.cmd run test:ui` |
| API Smoke Only (No Browser) | `npm.cmd run test:api` |
| Hybrid Smoke Only | `npm.cmd run test:hybrid` |
| Parallel (2 Workers) | `npx.cmd playwright test --project=chromium --workers=2` |
| Playwright UI Mode | `npm.cmd run test:ui-mode` |
| Debug Mode (Inspector) | `npm.cmd run test:debug` |
| Open HTML Report | `npm.cmd run report:html` |
| Open Trace Viewer | `npx.cmd playwright show-trace test-results/<test-folder>/trace.zip` |
| Allure Report (Requires Allure CLI + Java) | `npm.cmd run report:allure` |
