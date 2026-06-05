/**
 * Custom Playwright test fixtures for API testing.
 * Responsibility: Wire up the framework layers and provide pre-configured
 * service instances to test classes via Playwright's fixture system.
 *
 * This is the ONLY place where layers are composed together.
 * Tests receive ready-to-use service instances.
 */

import { test as base, type APIRequestContext } from '@playwright/test';
import { loadEnvironmentConfig } from '../config/environment.config.js';
import { AuthManager } from '../auth/auth.manager.js';
import { RequestHelper } from '../core/request.helper.js';
import { UserClient } from '../clients/user.client.js';
import { UserService } from '../services/user.service.js';
import { SchemaValidator } from '../schemas/schema.validator.js';
import { Logger } from '../logging/logger.js';

/**
 * Custom fixture type definitions.
 * These fixtures are available in all tests that import from this module.
 */
interface ApiFixtures {
  /** Pre-configured UserService instance */
  userService: UserService;
  /** Pre-configured SchemaValidator instance */
  schemaValidator: SchemaValidator;
  /** The underlying RequestHelper (for advanced usage) */
  requestHelper: RequestHelper;
}

const logger = new Logger('ApiFixtures');

/**
 * Extended test with API automation fixtures.
 * Each fixture handles its own lifecycle (setup/teardown).
 */
export const test = base.extend<ApiFixtures>({
  /**
   * RequestHelper fixture — creates AuthManager and wraps the Playwright request context.
   * The `request` fixture is provided by Playwright and respects baseURL from config.
   */
  requestHelper: async ({ request }: { request: APIRequestContext }, use: (r: RequestHelper) => Promise<void>) => {
    const config = loadEnvironmentConfig();
    const authManager = new AuthManager(config);
    const helper = new RequestHelper(request, authManager, config.defaultTimeout);
    logger.info('RequestHelper fixture initialized.');
    await use(helper);
  },

  /**
   * UserService fixture — composes UserClient with RequestHelper.
   */
  userService: async ({ requestHelper }: { requestHelper: RequestHelper }, use: (r: UserService) => Promise<void>) => {
    const userClient = new UserClient(requestHelper);
    const userService = new UserService(userClient);
    logger.info('UserService fixture initialized.');
    await use(userService);
  },

  /**
   * SchemaValidator fixture — provides a reusable schema validator.
   */
  schemaValidator: async ({}, use: (r: SchemaValidator) => Promise<void>) => {
    const validator = new SchemaValidator();
    logger.info('SchemaValidator fixture initialized.');
    await use(validator);
  },
});

/** Re-export expect from Playwright for convenience. */
export { expect } from '@playwright/test';
