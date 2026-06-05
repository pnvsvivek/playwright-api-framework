/**
 * Abstract base service.
 * Responsibility: Provide shared infrastructure for all domain services.
 * Services orchestrate business workflows using clients.
 *
 * Services must NOT contain assertions or direct HTTP calls.
 */

import { Logger } from '../logging/logger.js';

export abstract class BaseService {
  protected readonly logger: Logger;

  constructor(context: string) {
    this.logger = new Logger(context);
  }
}
