/**
 * OAuth2 Client Credentials authentication strategy.
 * Responsibility: Obtain access tokens via OAuth2 client_credentials grant.
 * Caches tokens until near-expiry using TokenCache.
 */

import { AuthStrategy } from './auth.strategy.js';
import { TokenCache } from '../token.cache.js';
import { Logger } from '../../logging/logger.js';

export interface OAuth2Config {
  readonly tokenUrl: string;
  readonly clientId: string;
  readonly clientSecret: string;
  readonly scope: string;
}

export class OAuth2Strategy implements AuthStrategy {
  private readonly logger = new Logger('OAuth2Strategy');
  private readonly tokenCache: TokenCache;
  private readonly config: OAuth2Config;

  constructor(config: OAuth2Config, tokenCache?: TokenCache) {
    this.config = config;
    this.tokenCache = tokenCache ?? new TokenCache();

    if (!this.config.tokenUrl || !this.config.clientId || !this.config.clientSecret) {
      this.logger.warn(
        'OAuth2 configuration is incomplete. Token URL, Client ID, and Client Secret are required.'
      );
    }
  }

  async getHeaders(): Promise<Record<string, string>> {
    const token = await this.getAccessToken();

    if (!token) {
      this.logger.warn('No access token available. Returning empty headers.');
      return {};
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  }

  getName(): string {
    return 'OAuth2';
  }

  /**
   * Retrieves a valid access token. Uses cache if available, otherwise fetches a new one.
   */
  private async getAccessToken(): Promise<string | null> {
    // Check cache first
    const cachedToken = this.tokenCache.getToken();
    if (cachedToken) {
      this.logger.debug('Using cached OAuth2 token.');
      return cachedToken;
    }

    // Fetch new token
    this.logger.info(`Requesting new OAuth2 token from: ${this.config.tokenUrl}`);
    return this.fetchToken();
  }

  /**
   * Fetches a new access token from the OAuth2 token endpoint.
   * Uses native fetch API (available in Node.js 18+).
   */
  private async fetchToken(): Promise<string | null> {
    try {
      const body = new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret,
        scope: this.config.scope,
      });

      const response = await fetch(this.config.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(
          `OAuth2 token request failed: ${response.status} ${response.statusText}`,
          { body: errorText }
        );
        return null;
      }

      const data = (await response.json()) as { access_token: string; expires_in: number };

      if (!data.access_token) {
        this.logger.error('OAuth2 token response missing access_token field.', { data });
        return null;
      }

      // Cache the token
      const expiresIn = data.expires_in || 3600; // Default 1 hour
      this.tokenCache.setToken(data.access_token, expiresIn);

      this.logger.info(`OAuth2 token obtained. Expires in ${expiresIn}s.`);
      return data.access_token;
    } catch (error) {
      this.logger.error('OAuth2 token fetch error.', {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }
}
