/**
 * Centralized HTTP request helper.
 * Responsibility: Execute HTTP requests via Playwright APIRequestContext.
 * Injects auth headers, logs requests/responses, wraps responses.
 * 
 * This is the ONLY class that directly interacts with APIRequestContext methods.
 * No assertions, no business logic.
 */

import type { APIRequestContext } from '@playwright/test';
import { ApiResponse } from './api.response.js';
import { AuthManager } from '../auth/auth.manager.js';
import { Logger } from '../logging/logger.js';
import type { RequestOptions } from '../models/api-response.model.js';

export class RequestHelper {
  private readonly logger = new Logger('RequestHelper');
  private readonly context: APIRequestContext;
  private readonly authManager: AuthManager;
  private readonly defaultTimeout: number;

  constructor(
    context: APIRequestContext,
    authManager: AuthManager,
    defaultTimeout: number = 30000
  ) {
    this.context = context;
    this.authManager = authManager;
    this.defaultTimeout = defaultTimeout;
  }

  /**
   * Sends a GET request.
   * @param url - Relative or absolute URL.
   * @param options - Optional request configuration.
   */
  async get<T = unknown>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('GET', url, options);
  }

  /**
   * Sends a POST request.
   * @param url - Relative or absolute URL.
   * @param options - Optional request configuration (include `data` for body).
   */
  async post<T = unknown>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('POST', url, options);
  }

  /**
   * Sends a PUT request.
   * @param url - Relative or absolute URL.
   * @param options - Optional request configuration (include `data` for body).
   */
  async put<T = unknown>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('PUT', url, options);
  }

  /**
   * Sends a PATCH request.
   * @param url - Relative or absolute URL.
   * @param options - Optional request configuration (include `data` for body).
   */
  async patch<T = unknown>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('PATCH', url, options);
  }

  /**
   * Sends a DELETE request.
   * @param url - Relative or absolute URL.
   * @param options - Optional request configuration.
   */
  async delete<T = unknown>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.sendRequest<T>('DELETE', url, options);
  }

  /**
   * Internal method that executes the actual HTTP request.
   * Merges auth headers, logs request/response, wraps the response.
   */
  private async sendRequest<T>(
    method: string,
    url: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    // Resolve auth headers
    const authHeaders = await this.authManager.getAuthHeaders();

    // Merge headers: auth + user-provided
    const mergedHeaders: Record<string, string> = {
      ...authHeaders,
      ...options?.headers,
    };

    // Build Playwright request options
    const requestOptions: Record<string, unknown> = {
      headers: mergedHeaders,
      timeout: options?.timeout ?? this.defaultTimeout,
    };

    if (options?.data !== undefined) {
      requestOptions['data'] = options.data;
    }

    if (options?.params) {
      requestOptions['params'] = options.params;
    }

    if (options?.form) {
      requestOptions['form'] = options.form;
    }

    if (options?.failOnStatusCode !== undefined) {
      requestOptions['failOnStatusCode'] = options.failOnStatusCode;
    }

    // Log request
    this.logger.logRequest(method, url, {
      headers: this.sanitizeHeaders(mergedHeaders),
      hasBody: options?.data !== undefined,
    });

    const startTime = Date.now();

    try {
      // Execute request using the appropriate APIRequestContext method
      const rawResponse = await this.executeRequest(method, url, requestOptions);
      const response = await ApiResponse.fromPlaywrightResponse<T>(rawResponse, startTime);

      // Log response
      this.logger.logResponse(method, url, response.status, response.duration);

      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(`Request failed: ${method} ${url} (${duration}ms)`, {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  /**
   * Maps HTTP method string to the corresponding APIRequestContext method.
   */
  private async executeRequest(
    method: string,
    url: string,
    options: Record<string, unknown>
  ) {
    switch (method.toUpperCase()) {
      case 'GET':
        return this.context.get(url, options);
      case 'POST':
        return this.context.post(url, options);
      case 'PUT':
        return this.context.put(url, options);
      case 'PATCH':
        return this.context.patch(url, options);
      case 'DELETE':
        return this.context.delete(url, options);
      case 'HEAD':
        return this.context.head(url, options);
      default:
        throw new Error(`[RequestHelper] Unsupported HTTP method: ${method}`);
    }
  }

  /**
   * Sanitizes headers for logging (masks sensitive values like tokens).
   */
  private sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
    const sanitized: Record<string, string> = {};
    const sensitiveKeys = ['authorization', 'x-api-key', 'cookie', 'set-cookie'];

    for (const [key, value] of Object.entries(headers)) {
      if (sensitiveKeys.includes(key.toLowerCase())) {
        sanitized[key] = value.substring(0, 10) + '***REDACTED***';
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }
}
