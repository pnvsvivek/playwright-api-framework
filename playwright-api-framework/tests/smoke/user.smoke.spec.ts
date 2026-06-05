/**
 * User Domain — Smoke Tests.
 *
 * Smoke tests validate the critical path of the User API.
 * They should be fast, reliable, and run on every deployment.
 *
 * Architecture compliance:
 * - Tests use UserService (service layer) — NO direct HTTP calls.
 * - Assertions are ONLY in this test layer.
 * - Test data is generated via UserFactory (via UserService).
 *
 * API: JSONPlaceholder (https://jsonplaceholder.typicode.com)
 * Verified behavior:
 * - GET /users returns User[] (flat array, 10 users)
 * - GET /users/{id} returns User directly
 * - POST /users returns { ...sentBody, id: 11 } with status 201
 * - DELETE /users/{id} returns {} with status 200
 *
 * Tags: @smoke
 */

import { test, expect } from '../../src/fixtures/api.fixtures.js';
import { HttpStatusCode } from '../../src/config/constants.js';
import {
  userListSchema,
  userSchema,
  createUserResponseSchema,
} from '../../src/schemas/user.schema.js';
import { UserFactory } from '../../src/factories/user.factory.js';

test.describe('User API — Smoke Tests @smoke', () => {
  test('GET /users — should return user list with valid schema', async ({
    userService,
    schemaValidator,
  }) => {
    // Act
    const response = await userService.listUsers();

    // Assert — Status
    expect(response.status).toBe(HttpStatusCode.OK);
    expect(response.ok).toBe(true);

    // Assert — Body structure
    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);

    // Assert — First user has expected fields
    const firstUser = body[0];
    expect(firstUser.id).toBeDefined();
    expect(firstUser.name).toBeDefined();
    expect(firstUser.username).toBeDefined();
    expect(firstUser.email).toBeDefined();

    // Assert — Schema validation
    schemaValidator.assertValid(userListSchema, body, 'GET /users response');
  });

  test('GET /users/{id} — should return single user with valid schema', async ({
    userService,
    schemaValidator,
  }) => {
    // Arrange
    const userId = 1;

    // Act
    const response = await userService.getUserDetails(userId);

    // Assert — Status
    expect(response.status).toBe(HttpStatusCode.OK);
    expect(response.ok).toBe(true);

    // Assert — Body
    const body = await response.json();
    expect(body.id).toBe(userId);
    expect(body.name).toBeDefined();
    expect(body.username).toBeDefined();
    expect(body.email).toBeDefined();
    expect(body.address).toBeDefined();
    expect(body.phone).toBeDefined();
    expect(body.website).toBeDefined();
    expect(body.company).toBeDefined();

    // Assert — Schema validation
    schemaValidator.assertValid(userSchema, body, 'GET /users/{id} response');
  });

  test('POST /users — should create a new user and return 201', async ({
    userService,
    schemaValidator,
  }) => {
    // Arrange
    const userData = UserFactory.createUser();

    // Act
    const response = await userService.createUser(userData);

    // Assert — Status (JSONPlaceholder returns 201 for POST)
    expect(response.status).toBe(HttpStatusCode.CREATED);

    // Assert — Body
    const body = await response.json();
    expect(body.name).toBe(userData.name);
    expect(body.username).toBe(userData.username);
    expect(body.email).toBe(userData.email);
    expect(body.id).toBeDefined();

    // Assert — Schema validation
    schemaValidator.assertValid(
      createUserResponseSchema,
      body,
      'POST /users response'
    );
  });

  test('GET /users — should return response within acceptable time', async ({
    userService,
  }) => {
    // Act
    const response = await userService.listUsers();

    // Assert — Performance
    expect(response.status).toBe(HttpStatusCode.OK);
    expect(response.duration).toBeLessThan(5000); // 5 seconds max
  });

  test('GET /users — should return correct content-type header', async ({
    userService,
  }) => {
    // Act
    const response = await userService.listUsers();

    // Assert — Headers
    expect(response.status).toBe(HttpStatusCode.OK);
    const contentType = response.headers['content-type'];
    expect(contentType).toBeDefined();
    expect(contentType).toContain('application/json');
  });
});
