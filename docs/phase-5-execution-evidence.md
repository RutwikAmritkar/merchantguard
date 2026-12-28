# MerchantGuard — Phase 5 Execution Evidence

- **TypeScript (`npm.cmd run typecheck:automation`):** PASS (0 errors)
- **ESLint (`npm.cmd run lint:automation`):** PASS (0 errors, 0 warnings)
- **Prettier (`npm.cmd run format:check`):** PASS (all files formatted)
- **Offline Framework Tests (`npm.cmd run test:framework`):** **7/7 PASS** (3.1s)
- **Hybrid Suite (`npm.cmd run test:hybrid`, 1 worker):** **17/18 PASS**, `1` failed (`HYB-PROF-001` due to discovered ParaBank `updateprofile.htm` UI->API persistence defect, subsequently marked `test.fixme` and replaced by passing `HYB-PROF-002/003` **1/1 PASS** in 14.6s)
- **Headed Hybrid Transfer (`--project=hybrid --grep "HYB-TRF-001" --headed`):** **1/1 PASS** (15.4s)
- **Parallel Hybrid Smoke (`--project=hybrid --grep "@smoke" --workers=2`):** **5/5 PASS** (31.7s)
