FROM mcr.microsoft.com/playwright:v1.66.1-noble

WORKDIR /app

COPY package.json package-lock.json tsconfig.base.json tsconfig.automation.json playwright.config.ts .env.example ./
RUN npm ci

COPY automation ./automation
COPY test-assets ./test-assets

RUN mkdir -p playwright-report test-results allure-results blob-report playwright/.auth && chown -R pwuser:pwuser /app

USER pwuser

ENV CI=true
ENV HEADLESS=true
ENV TARGET_ENV=ci

CMD ["npm", "run", "test:framework"]
