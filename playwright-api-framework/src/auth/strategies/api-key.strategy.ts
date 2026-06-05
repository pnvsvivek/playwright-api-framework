/**
 * API Key authentication strategy.
 * Responsibility: Provide API key header from config.
 */

import { AuthStrategy } from './auth.strategy.js';
import { Logger } from '../../logging/logger.js';

export class ApiKeyStrategy implements AuthStrategy {
  private readonly logger = new Logger('ApiKeyStrategy');
  private readonly apiKey: string;
  private readonly headerName: string;

  constructor(apiKey: string, headerName: string = 'x-api-key') {
    this.apiKey = apiKey;
    this.headerName = headerName;

    if (!this.apiKey) {
      this.logger.warn('API key is empty. Requests may fail authentication.');
    }
  }

  async getHeaders(): Promise<Record<string, string>> {
    this.logger.debug(`Generating API key header: ${this.headerName}.`);

    if (!this.apiKey) {
      return {};
    }

    return {
      [this.headerName]: this.apiKey,
    };
  }

  getName(): string {
    return 'ApiKey';
  }
}
