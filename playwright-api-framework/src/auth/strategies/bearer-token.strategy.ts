/**
 * Bearer Token authentication strategy.
 * Responsibility: Provide Authorization header using a static bearer token from config.
 */

import { AuthStrategy } from './auth.strategy.js';
import { Logger } from '../../logging/logger.js';

export class BearerTokenStrategy implements AuthStrategy {
  private readonly logger = new Logger('BearerTokenStrategy');
  private readonly token: string;

  constructor(token: string) {
    this.token = token;

    if (!this.token) {
      this.logger.warn('Bearer token is empty. Requests may fail authentication.');
    }
  }

  async getHeaders(): Promise<Record<string, string>> {
    this.logger.debug('Generating Bearer token headers.');

    if (!this.token) {
      return {};
    }

    return {
      Authorization: `Bearer ${this.token}`,
    };
  }

  getName(): string {
    return 'BearerToken';
  }
}
