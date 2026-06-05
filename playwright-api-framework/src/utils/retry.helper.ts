/**
 * Retry utility with exponential backoff.
 * Responsibility: Retry async operations that may fail transiently.
 */

import { Logger } from '../logging/logger.js';

const logger = new Logger('RetryHelper');

export interface RetryOptions {
  /** Maximum number of retry attempts (default: 3) */
  readonly maxRetries?: number;
  /** Initial delay in milliseconds between retries (default: 1000) */
  readonly initialDelayMs?: number;
  /** Multiplier for exponential backoff (default: 2) */
  readonly backoffMultiplier?: number;
  /** Optional predicate to determine if an error is retryable */
  readonly retryCondition?: (error: unknown) => boolean;
}

/**
 * Retries an async function with exponential backoff.
 * @param fn - The async function to retry.
 * @param options - Retry configuration.
 * @returns The result of the function if it succeeds.
 * @throws The last error if all retries are exhausted.
 */
export async function retryAsync<T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxRetries = 3,
    initialDelayMs = 1000,
    backoffMultiplier = 2,
    retryCondition,
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Check if error is retryable
      if (retryCondition && !retryCondition(error)) {
        logger.warn(`Non-retryable error on attempt ${attempt + 1}. Throwing immediately.`);
        throw error;
      }

      if (attempt < maxRetries) {
        const delay = initialDelayMs * Math.pow(backoffMultiplier, attempt);
        logger.warn(
          `Attempt ${attempt + 1}/${maxRetries + 1} failed. Retrying in ${delay}ms...`,
          { error: error instanceof Error ? error.message : String(error) }
        );
        await sleep(delay);
      } else {
        logger.error(
          `All ${maxRetries + 1} attempts exhausted.`,
          { error: error instanceof Error ? error.message : String(error) }
        );
      }
    }
  }

  throw lastError;
}

/**
 * Promise-based sleep utility.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
