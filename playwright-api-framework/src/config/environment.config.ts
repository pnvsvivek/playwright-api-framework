/**
 * Environment configuration loader.
 * Responsibility: Load and validate environment-specific configuration from .env files.
 * Uses dotenv to load the correct .env.{env} file based on TEST_ENV variable.
 */

import dotenv from 'dotenv';
import path from 'path';
import { AuthType, Defaults, Environment } from './constants.js';

export interface EnvironmentConfig {
  readonly baseUrl: string;
  readonly authType: AuthType;
  readonly authTokenUrl: string;
  readonly authClientId: string;
  readonly authClientSecret: string;
  readonly authScope: string;
  readonly bearerToken: string;
  readonly apiKey: string;
  readonly apiKeyHeader: string;
  readonly logLevel: string;
  readonly workers: number;
  readonly defaultTimeout: number;
  readonly retryCount: number;
  readonly environment: Environment;
}

let cachedConfig: EnvironmentConfig | null = null;

/**
 * Resolves the current environment from TEST_ENV variable.
 * Defaults to 'dev' if not set.
 */
function resolveEnvironment(): Environment {
  const env = process.env['TEST_ENV']?.toLowerCase();
  const validEnvironments: string[] = Object.values(Environment);

  if (env && validEnvironments.includes(env)) {
    return env as Environment;
  }

  if (env) {
    console.warn(
      `[EnvironmentConfig] Unknown TEST_ENV="${env}". Valid values: ${validEnvironments.join(', ')}. Defaulting to "dev".`
    );
  }

  return Environment.DEV;
}

/**
 * Loads environment configuration. Uses singleton pattern to prevent re-loading.
 * @returns EnvironmentConfig — fully resolved, typed configuration.
 * @throws Error if required variables (BASE_URL) are missing.
 */
export function loadEnvironmentConfig(): EnvironmentConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  const environment = resolveEnvironment();
  const envFilePath = path.resolve(process.cwd(), `.env.${environment}`);

  // Load environment-specific .env file
  const result = dotenv.config({ path: envFilePath });

  if (result.error) {
    console.warn(
      `[EnvironmentConfig] Could not load ${envFilePath}: ${result.error.message}. Using process.env values.`
    );
  }

  // Validate required variables
  const baseUrl = process.env['BASE_URL'];
  if (!baseUrl) {
    throw new Error(
      `[EnvironmentConfig] BASE_URL is required but not set. Ensure .env.${environment} exists and contains BASE_URL.`
    );
  }

  cachedConfig = Object.freeze({
    baseUrl,
    authType: (process.env['AUTH_TYPE'] as AuthType) || AuthType.BEARER,
    authTokenUrl: process.env['AUTH_TOKEN_URL'] || '',
    authClientId: process.env['AUTH_CLIENT_ID'] || '',
    authClientSecret: process.env['AUTH_CLIENT_SECRET'] || '',
    authScope: process.env['AUTH_SCOPE'] || '',
    bearerToken: process.env['BEARER_TOKEN'] || '',
    apiKey: process.env['API_KEY'] || '',
    apiKeyHeader: process.env['API_KEY_HEADER'] || 'x-api-key',
    logLevel: process.env['LOG_LEVEL'] || Defaults.LOG_LEVEL,
    workers: parseInt(process.env['WORKERS'] || String(Defaults.WORKERS), 10),
    defaultTimeout: parseInt(process.env['DEFAULT_TIMEOUT'] || String(Defaults.TIMEOUT), 10),
    retryCount: parseInt(process.env['RETRY_COUNT'] || String(Defaults.RETRY_COUNT), 10),
    environment,
  });

  return cachedConfig;
}

/**
 * Resets the cached configuration. Used for testing the config module itself.
 */
export function resetConfigCache(): void {
  cachedConfig = null;
}
