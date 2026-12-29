import js from "@eslint/js";
import playwright from "eslint-plugin-playwright";
import tseslint from "typescript-eslint";

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: [
      "**/dist/**",
      "**/node_modules/**",
      "**/coverage/**",
      "playwright-report/**",
      "test-results/**",
      "allure-results/**",
      "allure-report/**",
    ],
  },
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["automation/fixtures/**/*.ts"],
    rules: {
      "no-empty-pattern": "off",
    },
  },
  {
    files: ["automation/tests/**/*.ts"],
    ...playwright.configs["flat/recommended"],
    rules: {
      ...playwright.configs["flat/recommended"].rules,
      "playwright/no-wait-for-timeout": "error",
      "playwright/no-force-option": "error",
      "playwright/no-focused-test": "error",
      "playwright/expect-expect": [
        "warn",
        {
          assertFunctionNames: [
            "expect",
            "expectParaBankApiError",
            "expectTransferBalances",
            "expectThreeWayTransferReconciliation",
            "expectThreeWayBillPayReconciliation",
          ],
        },
      ],
    },
  },
);
