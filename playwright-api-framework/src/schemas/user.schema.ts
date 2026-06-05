/**
 * User domain JSON schemas for response validation.
 * Responsibility: Define JSON Schema definitions for User API responses.
 *
 * Schemas verified against JSONPlaceholder API response shapes.
 */

/**
 * Schema for the Geo sub-object.
 */
const geoSchema = {
  type: 'object',
  properties: {
    lat: { type: 'string' },
    lng: { type: 'string' },
  },
  required: ['lat', 'lng'],
  additionalProperties: false,
} as const;

/**
 * Schema for the Address sub-object.
 */
const addressSchema = {
  type: 'object',
  properties: {
    street: { type: 'string' },
    suite: { type: 'string' },
    city: { type: 'string' },
    zipcode: { type: 'string' },
    geo: geoSchema,
  },
  required: ['street', 'suite', 'city', 'zipcode', 'geo'],
  additionalProperties: false,
} as const;

/**
 * Schema for the Company sub-object.
 */
const companySchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    catchPhrase: { type: 'string' },
    bs: { type: 'string' },
  },
  required: ['name', 'catchPhrase', 'bs'],
  additionalProperties: false,
} as const;

/**
 * Schema for a single User object (GET /users/{id}).
 */
export const userSchema = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    name: { type: 'string', minLength: 1 },
    username: { type: 'string', minLength: 1 },
    email: { type: 'string' },
    address: addressSchema,
    phone: { type: 'string' },
    website: { type: 'string' },
    company: companySchema,
  },
  required: ['id', 'name', 'username', 'email', 'address', 'phone', 'website', 'company'],
  additionalProperties: false,
} as const;

/**
 * Schema for GET /users (array of users).
 */
export const userListSchema = {
  type: 'array',
  items: userSchema,
  minItems: 1,
} as const;

/**
 * Schema for POST /users response.
 * JSONPlaceholder returns echoed body + id.
 */
export const createUserResponseSchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    username: { type: 'string' },
    email: { type: 'string' },
    id: { type: 'integer' },
  },
  required: ['name', 'username', 'email', 'id'],
  additionalProperties: false,
} as const;

/**
 * Schema for PUT/PATCH /users/{id} response.
 * JSONPlaceholder returns echoed body + id.
 */
export const updateUserResponseSchema = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    username: { type: 'string' },
    email: { type: 'string' },
    id: { type: 'integer' },
  },
  required: ['id'],
  additionalProperties: true,
} as const;
