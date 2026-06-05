/**
 * User Domain — Regression Tests.
 *
 * Regression tests provide comprehensive coverage of the User API.
 * They cover edge cases, error handling, CRUD operations,
 * schema validation, and response header verification.
 *
 * Architecture compliance:
 * - Tests use UserService (service layer) — NO direct HTTP calls.
 * - Assertions are ONLY in this test layer.
 * - Test data is generated via UserFactory.
 *
 * API: JSONPlaceholder (https://jsonplaceholder.typicode.com)
 * Verified behavior:
 * - GET /users returns User[] (10 users)
 * - GET /users/{id} returns User directly, 404 for non-existent
 * - POST /users returns { ...body, id: 11 } with status 201
 * - PUT /users/{id} returns { ...body, id } with status 200
 * - PATCH /users/{id} returns { ...body, id } with status 200
 * - DELETE /users/{id} returns {} with status 200
 *
 * Tags: @regression
 */

import { test, expect } from '../../src/fixtures/api.fixtures.js';
import { HttpStatusCode } from '../../src/config/constants.js';
import {
  userListSchema,
  userSchema,
  createUserResponseSchema,
  updateUserResponseSchema,
} from '../../src/schemas/user.schema.js';
import { UserFactory } from '../../src/factories/user.factory.js';

test.describe('User API — CRUD Operations @regression', () => {
  test('POST /users — should create user with generated data', async ({
    userService,
    schemaValidator,
  }) => {
    // Act — Use service method that auto-generates test data
    const response = await userService.createNewUser();

    // Assert
    expect(response.status).toBe(HttpStatusCode.CREATED);

    const body = await response.json();
    expect(body.id).toBeDefined();
    expect(body.name).toBeDefined();
    expect(body.username).toBeDefined();
    expect(body.email).toBeDefined();

    schemaValidator.assertValid(createUserResponseSchema, body, 'POST /users response');
  });

  test('POST /users — should create user with specific data', async ({
    userService,
    schemaValidator,
  }) => {
    // Arrange
    const userData = UserFactory.createUserWithOverrides({
      name: 'John Doe',
      username: 'johndoe',
    });

    // Act
    const response = await userService.createUser(userData);

    // Assert
    expect(response.status).toBe(HttpStatusCode.CREATED);

    const body = await response.json();
    expect(body.name).toBe('John Doe');
    expect(body.username).toBe('johndoe');
    expect(body.id).toBeDefined();

    schemaValidator.assertValid(createUserResponseSchema, body, 'POST /users response');
  });

  test('PUT /users/{id} — should fully update user', async ({
    userService,
    schemaValidator,
  }) => {
    // Arrange
    const userId = 1;
    const updateData = UserFactory.updateUser();

    // Act
    const response = await userService.updateUser(userId, updateData);

    // Assert
    expect(response.status).toBe(HttpStatusCode.OK);

    const body = await response.json();
    expect(body.name).toBe(updateData.name);
    expect(body.id).toBe(userId);

    schemaValidator.assertValid(
      updateUserResponseSchema,
      body,
      'PUT /users/{id} response'
    );
  });

  test('PATCH /users/{id} — should partially update user', async ({
    userService,
    schemaValidator,
  }) => {
    // Arrange
    const userId = 1;
    const patchData = UserFactory.updateUserWithOverrides({ name: 'Patched User' });

    // Act
    const response = await userService.patchUser(userId, patchData);

    // Assert
    expect(response.status).toBe(HttpStatusCode.OK);

    const body = await response.json();
    expect(body.name).toBe('Patched User');
    expect(body.id).toBe(userId);

    schemaValidator.assertValid(
      updateUserResponseSchema,
      body,
      'PATCH /users/{id} response'
    );
  });

  test('DELETE /users/{id} — should delete user and return 200', async ({
    userService,
  }) => {
    // Arrange — JSONPlaceholder returns 200 for DELETE, not 204
    const userId = 1;

    // Act
    const response = await userService.deleteUser(userId);

    // Assert
    expect(response.status).toBe(HttpStatusCode.OK);
  });
});

test.describe('User API — Retrieval @regression', () => {
  test('GET /users — should return all users', async ({
    userService,
    schemaValidator,
  }) => {
    // Act
    const response = await userService.listUsers();

    // Assert
    expect(response.status).toBe(HttpStatusCode.OK);

    const body = await response.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(10); // JSONPlaceholder has exactly 10 users

    schemaValidator.assertValid(userListSchema, body, 'GET /users response');
  });

  test('GET /users/{id} — should return correct user data', async ({
    userService,
    schemaValidator,
  }) => {
    // Arrange
    const userId = 1;

    // Act
    const response = await userService.getUserDetails(userId);

    // Assert
    expect(response.status).toBe(HttpStatusCode.OK);

    const body = await response.json();
    expect(body.id).toBe(userId);
    expect(typeof body.name).toBe('string');
    expect(typeof body.username).toBe('string');
    expect(typeof body.email).toBe('string');
    expect(typeof body.phone).toBe('string');
    expect(typeof body.website).toBe('string');
    expect(body.address).toBeDefined();
    expect(body.company).toBeDefined();

    schemaValidator.assertValid(userSchema, body, 'GET /users/{id} response');
  });

  test('GET /users/{id} — should return 404 for non-existent user', async ({
    userService,
  }) => {
    // Arrange — JSONPlaceholder returns 404 for non-existent IDs
    const nonExistentUserId = 99999;

    // Act
    const response = await userService.getUserDetails(nonExistentUserId);

    // Assert
    expect(response.status).toBe(HttpStatusCode.NOT_FOUND);
    expect(response.ok).toBe(false);
  });
});

test.describe('User API — Schema Validation @regression', () => {
  test('GET /users — response should match user list schema', async ({
    userService,
    schemaValidator,
  }) => {
    const response = await userService.listUsers();
    const body = await response.json();

    schemaValidator.assertValid(
      userListSchema,
      body,
      'User list response schema'
    );
  });

  test('GET /users/{id} — response should match single user schema', async ({
    userService,
    schemaValidator,
  }) => {
    const response = await userService.getUserDetails(1);
    const body = await response.json();

    schemaValidator.assertValid(
      userSchema,
      body,
      'Single user response schema'
    );
  });

  test('GET /users — each user should have nested address object', async ({
    userService,
  }) => {
    const response = await userService.listUsers();
    const body = await response.json();

    for (const user of body) {
      expect(user.address).toBeDefined();
      expect(user.address.street).toBeDefined();
      expect(user.address.city).toBeDefined();
      expect(user.address.geo).toBeDefined();
      expect(user.address.geo.lat).toBeDefined();
      expect(user.address.geo.lng).toBeDefined();
    }
  });

  test('GET /users — each user should have nested company object', async ({
    userService,
  }) => {
    const response = await userService.listUsers();
    const body = await response.json();

    for (const user of body) {
      expect(user.company).toBeDefined();
      expect(user.company.name).toBeDefined();
      expect(user.company.catchPhrase).toBeDefined();
      expect(user.company.bs).toBeDefined();
    }
  });
});

test.describe('User API — Response Headers @regression', () => {
  test('GET /users — should return correct content-type', async ({
    userService,
  }) => {
    const response = await userService.listUsers();

    expect(response.headers['content-type']).toContain('application/json');
  });

  test('POST /users — should return correct content-type', async ({
    userService,
  }) => {
    const userData = UserFactory.createUser();
    const response = await userService.createUser(userData);

    expect(response.headers['content-type']).toContain('application/json');
  });
});

test.describe('User API — Multi-Step Workflows @regression', () => {
  test('Create user and verify list endpoint works', async ({
    userService,
  }) => {
    // Act — Multi-step workflow via service
    const { createResponse, listResponse } = await userService.createAndListUsers();

    // Assert — Create
    expect(createResponse.status).toBe(HttpStatusCode.CREATED);
    const createdUser = await createResponse.json();
    expect(createdUser.id).toBeDefined();

    // Assert — List
    expect(listResponse.status).toBe(HttpStatusCode.OK);
    const list = await listResponse.json();
    expect(list.length).toBeGreaterThan(0);
  });

  test('Update user with generated data', async ({ userService, schemaValidator }) => {
    // Act — Multi-step: update with auto-generated data
    const userId = 1;
    const response = await userService.updateUserWithGeneratedData(userId);

    // Assert
    expect(response.status).toBe(HttpStatusCode.OK);
    const body = await response.json();
    expect(body.name).toBeDefined();
    expect(body.id).toBe(userId);

    schemaValidator.assertValid(
      updateUserResponseSchema,
      body,
      'Update with generated data response'
    );
  });
});

test.describe('User API — Performance @regression', () => {
  test('GET /users — should respond within 5 seconds', async ({ userService }) => {
    const response = await userService.listUsers();

    expect(response.status).toBe(HttpStatusCode.OK);
    expect(response.duration).toBeLessThan(5000);
  });

  test('POST /users — should respond within 5 seconds', async ({ userService }) => {
    const userData = UserFactory.createUser();
    const response = await userService.createUser(userData);

    expect(response.status).toBe(HttpStatusCode.CREATED);
    expect(response.duration).toBeLessThan(5000);
  });
});
