/**
 * Abstract base client.
 * Responsibility: Provide shared infrastructure for all API clients.
 * Each domain client extends this class and maps endpoints to methods.
 *
 * Clients must NOT contain assertions or business logic.
 */

import { RequestHelper } from '../core/request.helper.js';
import { ApiResponse } from '../core/api.response.js';
import type { RequestOptions } from '../models/api-response.model.js';

export abstract class BaseClient {
  protected readonly requestHelper: RequestHelper;

  constructor(requestHelper: RequestHelper) {
    this.requestHelper = requestHelper;
  }

  /**
   * Convenience GET method for subclasses.
   */
  protected async get<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.requestHelper.get<T>(url, options);
  }

  /**
   * Convenience POST method for subclasses.
   */
  protected async post<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.requestHelper.post<T>(url, options);
  }

  /**
   * Convenience PUT method for subclasses.
   */
  protected async put<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.requestHelper.put<T>(url, options);
  }

  /**
   * Convenience PATCH method for subclasses.
   */
  protected async patch<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.requestHelper.patch<T>(url, options);
  }

  /**
   * Convenience DELETE method for subclasses.
   */
  protected async delete<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.requestHelper.delete<T>(url, options);
  }
}
