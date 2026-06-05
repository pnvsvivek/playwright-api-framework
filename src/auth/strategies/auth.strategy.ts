/**
 * Authentication strategy interface.
 * Responsibility: Define the contract for all authentication strategies.
 * Follows Strategy Pattern — each auth mechanism implements this interface.
 */

export interface AuthStrategy {
  /**
   * Returns authentication headers to be injected into API requests.
   * @returns A record of header name -> header value pairs.
   */
  getHeaders(): Promise<Record<string, string>>;

  /**
   * Returns the name of this authentication strategy for logging purposes.
   */
  getName(): string;
}
