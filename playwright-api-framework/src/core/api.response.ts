/**
 * Typed API response wrapper.
 * Responsibility: Wrap Playwright APIResponse with typed body, timing, and convenience methods.
 */

import type { APIResponse } from '@playwright/test';
import type { ApiResponseData } from '../models/api-response.model.js';

export class ApiResponse<T = unknown> {
  /** HTTP status code */
  readonly status: number;

  /** HTTP status text */
  readonly statusText: string;

  /** Response headers */
  readonly headers: Record<string, string>;

  /** Response URL */
  readonly url: string;

  /** Whether status is 200-299 */
  readonly ok: boolean;

  /** Request duration in milliseconds */
  readonly duration: number;

  /** Raw Playwright APIResponse (for advanced usage) */
  private readonly rawResponse: APIResponse;

  /** Cached parsed body */
  private parsedBody: T | undefined;

  private constructor(
    rawResponse: APIResponse,
    duration: number
  ) {
    this.rawResponse = rawResponse;
    this.status = rawResponse.status();
    this.statusText = rawResponse.statusText();
    this.headers = rawResponse.headers();
    this.url = rawResponse.url();
    this.ok = rawResponse.ok();
    this.duration = duration;
  }

  /**
   * Factory method to create an ApiResponse from a Playwright APIResponse.
   * @param rawResponse - The raw Playwright APIResponse.
   * @param startTime - The timestamp when the request was initiated (from Date.now()).
   */
  static async fromPlaywrightResponse<T>(
    rawResponse: APIResponse,
    startTime: number
  ): Promise<ApiResponse<T>> {
    const duration = Date.now() - startTime;
    const response = new ApiResponse<T>(rawResponse, duration);
    return response;
  }

  /**
   * Parses the response body as JSON.
   * Caches the result for subsequent calls.
   */
  async json(): Promise<T> {
    if (this.parsedBody !== undefined) {
      return this.parsedBody;
    }

    try {
      this.parsedBody = (await this.rawResponse.json()) as T;
    } catch {
      this.parsedBody = undefined as T;
    }

    return this.parsedBody;
  }

  /**
   * Returns the response body as a string.
   */
  async text(): Promise<string> {
    return this.rawResponse.text();
  }

  /**
   * Returns the response body as a Buffer.
   */
  async body(): Promise<Buffer> {
    return this.rawResponse.body();
  }

  /**
   * Converts to a plain data object (for logging/serialization).
   */
  async toData(): Promise<ApiResponseData<T>> {
    const body = await this.json();
    return {
      status: this.status,
      statusText: this.statusText,
      headers: this.headers,
      url: this.url,
      ok: this.ok,
      duration: this.duration,
      body,
    };
  }
}
