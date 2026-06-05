/**
 * Generic API response type definitions.
 * Responsibility: Define shared types for HTTP request/response handling.
 */

/**
 * Options for making HTTP requests via RequestHelper.
 */
export interface RequestOptions {
  /** Request body — objects will be JSON-serialized automatically */
  readonly data?: unknown;

  /** Query parameters appended to the URL */
  readonly params?: Record<string, string | number | boolean>;

  /** Additional HTTP headers (merged with defaults and auth headers) */
  readonly headers?: Record<string, string>;

  /** Request timeout in milliseconds */
  readonly timeout?: number;

  /** Form data (application/x-www-form-urlencoded) */
  readonly form?: Record<string, string | number | boolean>;

  /** Whether to throw on non-2xx status codes */
  readonly failOnStatusCode?: boolean;
}

/**
 * Parsed API response returned by the framework.
 * Wraps the raw Playwright APIResponse with typed body data.
 */
export interface ApiResponseData<T = unknown> {
  /** HTTP status code */
  readonly status: number;

  /** HTTP status text */
  readonly statusText: string;

  /** Response headers */
  readonly headers: Record<string, string>;

  /** Parsed response body */
  readonly body: T;

  /** Response URL */
  readonly url: string;

  /** Whether status is 200-299 */
  readonly ok: boolean;

  /** Request duration in milliseconds */
  readonly duration: number;
}
