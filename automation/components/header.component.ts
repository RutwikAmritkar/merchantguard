import { Locator, Page } from "@playwright/test";

export class HeaderComponent {
  readonly welcomeText: Locator;

  constructor(page: Page) {
    this.welcomeText = page.locator("#leftPanel .smallText");
  }
}
