/**
 * Centralized Authentication Manager.
 * Responsibility: Factory that creates and provides the correct AuthStrategy
 * based on environment configuration. Single entry point for auth header resolution.
 */

import { AuthType } from '../config/constants.js';
import { EnvironmentConfig } from '../config/environment.config.js';
import { Logger } from '../logging/logger.js';
import { AuthStrategy } from './strategies/auth.strategy.js';
import { BearerTokenStrategy } from './strategies/bearer-token.strategy.js';
import { OAuth2Strategy } from './strategies/oauth2.strategy.js';
import { ApiKeyStrategy } from './strategies/api-key.strategy.js';
import { TokenCache } from './token.cache.js';

export class AuthManager {
  private readonly logger = new Logger('AuthManager');
  private readonly strategy: AuthStrategy;

  constructor(config: EnvironmentConfig) {
    this.strategy = this.createStrategy(config);
    this.logger.info(`Authentication strategy initialized: ${this.strategy.getName()}`);
  }

  /**
   * Returns authentication headers from the active strategy.
   */
  async getAuthHeaders(): Promise<Record<string, string>> {
    return this.strategy.getHeaders();
  }

  /**
   * Returns the name of the active authentication strategy.
   */
  getStrategyName(): string {
    return this.strategy.getName();
  }

  /**
   * Creates the appropriate AuthStrategy based on the AUTH_TYPE config.
   */
  private createStrategy(config: EnvironmentConfig): AuthStrategy {
    switch (config.authType) {
      case AuthType.BEARER:
        return new BearerTokenStrategy(config.bearerToken);

      case AuthType.OAUTH2:
        return new OAuth2Strategy(
          {
            tokenUrl: config.authTokenUrl,
            clientId: config.authClientId,
            clientSecret: config.authClientSecret,
            scope: config.authScope,
          },
          new TokenCache()
        );

      case AuthType.API_KEY:
        return new ApiKeyStrategy(config.apiKey, config.apiKeyHeader);

      default:
        this.logger.warn(
          `Unknown auth type: "${config.authType}". Falling back to BearerToken strategy.`
        );
        return new BearerTokenStrategy(config.bearerToken);
    }
  }
}
