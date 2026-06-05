/**
 * User domain model definitions.
 * Responsibility: Define TypeScript interfaces for the User API (JSONPlaceholder).
 *
 * Verified against: https://jsonplaceholder.typicode.com API.
 * - GET /users returns User[] (flat array, no pagination wrapper)
 * - GET /users/{id} returns User (single object directly)
 * - POST /users returns sent body + { id } (status 201)
 * - PUT/PATCH /users/{id} returns sent body + { id } (status 200)
 * - DELETE /users/{id} returns {} (status 200)
 */

/**
 * Geo coordinates sub-object.
 */
export interface Geo {
  readonly lat: string;
  readonly lng: string;
}

/**
 * Address sub-object.
 */
export interface Address {
  readonly street: string;
  readonly suite: string;
  readonly city: string;
  readonly zipcode: string;
  readonly geo: Geo;
}

/**
 * Company sub-object.
 */
export interface Company {
  readonly name: string;
  readonly catchPhrase: string;
  readonly bs: string;
}

/**
 * User entity as returned by JSONPlaceholder GET endpoints.
 */
export interface User {
  readonly id: number;
  readonly name: string;
  readonly username: string;
  readonly email: string;
  readonly address: Address;
  readonly phone: string;
  readonly website: string;
  readonly company: Company;
}

/**
 * Request body for POST /users.
 */
export interface CreateUserRequest {
  readonly name: string;
  readonly username: string;
  readonly email: string;
}

/**
 * Response shape for POST /users.
 * JSONPlaceholder echoes the sent body and appends an auto-generated id.
 */
export interface CreateUserResponse {
  readonly name: string;
  readonly username: string;
  readonly email: string;
  readonly id: number;
}

/**
 * Request body for PUT/PATCH /users/{id}.
 */
export interface UpdateUserRequest {
  readonly name?: string;
  readonly username?: string;
  readonly email?: string;
}

/**
 * Response shape for PUT/PATCH /users/{id}.
 * JSONPlaceholder echoes the sent body and includes the id.
 */
export interface UpdateUserResponse {
  readonly name: string;
  readonly username: string;
  readonly email?: string;
  readonly id: number;
}
