/**
 * Token cache with TTL (time-to-live).
 * Responsibility: Cache authentication tokens to prevent redundant auth calls.
 * Thread-safe for parallel test execution (each worker gets its own Node.js process).
 */

import { Logger } from '../logging/logger.js';

interface CachedToken {
  readonly token: string;
  readonly expiresAt: number; // Unix timestamp in ms
}

export class TokenCache {
  private readonly logger = new Logger('TokenCache');
  private cache: CachedToken | null = null;

  /**
   * Buffer time in milliseconds before actual expiry to refresh the token.
   * Prevents using a token that is about to expire.
   */
  private readonly bufferMs: number;

  constructor(bufferMs: number = 60_000) {
    this.bufferMs = bufferMs;
  }

  /**
   * Retrieves a cached token if it exists and is not expired.
   * @returns The cached token string, or null if expired/missing.
   */
  getToken(): string | null {
    if (!this.cache) {
      this.logger.debug('No cached token found.');
      return null;
    }

    if (this.isExpired()) {
      this.logger.debug('Cached token is expired. Clearing cache.');
      this.clear();
      return null;
    }

    this.logger.debug('Returning cached token.');
    return this.cache.token;
  }

  /**
   * Stores a token in the cache with a TTL.
   * @param token - The token string to cache.
   * @param expiresInSeconds - Number of seconds until the token expires.
   */
  setToken(token: string, expiresInSeconds: number): void {
    this.cache = Object.freeze({
      token,
      expiresAt: Date.now() + expiresInSeconds * 1000,
    });
    this.logger.debug(`Token cached. Expires in ${expiresInSeconds}s.`);
  }

  /**
   * Checks if the cached token is expired (including buffer time).
   */
  isExpired(): boolean {
    if (!this.cache) {
      return true;
    }
    return Date.now() >= this.cache.expiresAt - this.bufferMs;
  }

  /**
   * Clears the cached token.
   */
  clear(): void {
    this.cache = null;
    this.logger.debug('Token cache cleared.');
  }
}
