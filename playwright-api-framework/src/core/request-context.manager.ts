/**
 * Playwright APIRequestContext lifecycle manager.
 * Responsibility: Create, configure, and dispose of APIRequestContext instances.
 * Uses the Playwright `request` fixture or `playwright.request.newContext()` for standalone usage.
 */

import { type APIRequestContext, request as playwrightRequest } from '@playwright/test';
import { Logger } from '../logging/logger.js';

export interface RequestContextOptions {
  readonly baseURL: string;
  readonly extraHTTPHeaders?: Record<string, string>;
  readonly ignoreHTTPSErrors?: boolean;
}

export class RequestContextManager {
  private readonly logger = new Logger('RequestContextManager');
  private context: APIRequestContext | null = null;

  /**
   * Creates a new APIRequestContext with the given options.
   * If a context already exists, it is disposed first.
   */
  async createContext(options: RequestContextOptions): Promise<APIRequestContext> {
    if (this.context) {
      this.logger.debug('Disposing existing context before creating a new one.');
      await this.dispose();
    }

    this.logger.info(`Creating APIRequestContext with baseURL: ${options.baseURL}`);

    this.context = await playwrightRequest.newContext({
      baseURL: options.baseURL,
      extraHTTPHeaders: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.extraHTTPHeaders,
      },
      ignoreHTTPSErrors: options.ignoreHTTPSErrors ?? false,
    });

    return this.context;
  }

  /**
   * Returns the current APIRequestContext.
   * @throws Error if no context has been created.
   */
  getContext(): APIRequestContext {
    if (!this.context) {
      throw new Error(
        '[RequestContextManager] No APIRequestContext available. Call createContext() first.'
      );
    }
    return this.context;
  }

  /**
   * Sets an externally-provided APIRequestContext (e.g., from Playwright fixture).
   */
  setContext(context: APIRequestContext): void {
    this.context = context;
    this.logger.debug('External APIRequestContext set.');
  }

  /**
   * Disposes the current APIRequestContext, freeing resources.
   */
  async dispose(): Promise<void> {
    if (this.context) {
      this.logger.debug('Disposing APIRequestContext.');
      await this.context.dispose();
      this.context = null;
    }
  }
}
