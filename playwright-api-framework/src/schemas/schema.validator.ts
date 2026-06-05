/**
 * JSON Schema validation utility using AJV.
 * Responsibility: Validate API response data against JSON schemas.
 * Uses singleton AJV instance for performance (compile once, validate many).
 */

import Ajv, { type ErrorObject } from 'ajv';
import addFormats from 'ajv-formats';
import { Logger } from '../logging/logger.js';

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: ErrorObject[] | null;
}

export class SchemaValidator {
  private readonly logger = new Logger('SchemaValidator');
  private readonly ajv: Ajv;

  constructor() {
    this.ajv = new Ajv({
      allErrors: true,
      verbose: true,
      strict: false,
    });
    addFormats(this.ajv);
    this.logger.debug('SchemaValidator initialized with AJV and ajv-formats.');
  }

  /**
   * Validates data against a JSON schema.
   * @param schema - The JSON Schema object.
   * @param data - The data to validate.
   * @returns ValidationResult with valid flag and any errors.
   */
  validate(schema: object, data: unknown): ValidationResult {
    const validate = this.ajv.compile(schema);
    const valid = validate(data);

    if (!valid) {
      this.logger.warn('Schema validation failed.', {
        errors: JSON.stringify(validate.errors),
      });
    } else {
      this.logger.debug('Schema validation passed.');
    }

    return {
      valid,
      errors: validate.errors ?? null,
    };
  }

  /**
   * Validates data and throws an error if validation fails.
   * @param schema - The JSON Schema object.
   * @param data - The data to validate.
   * @param context - Description for error messages.
   * @throws Error with detailed validation failure information.
   */
  assertValid(schema: object, data: unknown, context: string = 'Response'): void {
    const result = this.validate(schema, data);

    if (!result.valid) {
      const errorDetails = result.errors
        ?.map((e) => `${e.instancePath || '/'}: ${e.message}`)
        .join('; ');

      throw new Error(
        `[SchemaValidator] ${context} failed schema validation: ${errorDetails}`
      );
    }
  }
}
