import { Page, Route } from "@playwright/test";

export type RouteHandler = (route: Route) => Promise<void> | void;

interface RegisteredRoute {
  readonly pattern: string | RegExp;
  readonly handler: RouteHandler;
  matchedCount: number;
}

export class ScopedRouteManager {
  private readonly routes: RegisteredRoute[] = [];

  constructor(private readonly page: Page) {}

  async register(
    pattern: string | RegExp,
    handler: RouteHandler,
  ): Promise<{ getMatchCount: () => number }> {
    const entry: { pattern: string | RegExp; handler: RouteHandler; matchedCount: number } = {
      pattern,
      handler,
      matchedCount: 0,
    };
    const wrapped: RouteHandler = async (route) => {
      entry.matchedCount++;
      await handler(route);
    };
    entry.handler = wrapped;
    this.routes.push(entry);
    await this.page.route(pattern, wrapped);
    return {
      getMatchCount: () => entry.matchedCount,
    };
  }

  async unrouteAll(): Promise<void> {
    for (const entry of this.routes) {
      await this.page.unroute(entry.pattern, entry.handler);
    }
    this.routes.length = 0;
  }
}
