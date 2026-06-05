/**
 * User test data factory using Faker.
 * Responsibility: Generate dynamic test data for User domain tests.
 * Ensures each test run uses unique, realistic data.
 */

import { faker } from '@faker-js/faker';
import type { CreateUserRequest, UpdateUserRequest } from '../models/user.model.js';

export class UserFactory {
  /**
   * Generates a random user creation payload.
   */
  static createUser(): CreateUserRequest {
    return {
      name: faker.person.fullName(),
      username: faker.internet.username(),
      email: faker.internet.email(),
    };
  }

  /**
   * Generates a user creation payload with custom overrides.
   * @param overrides - Partial fields to override generated values.
   */
  static createUserWithOverrides(overrides: Partial<CreateUserRequest>): CreateUserRequest {
    return {
      ...UserFactory.createUser(),
      ...overrides,
    };
  }

  /**
   * Generates an update user payload.
   */
  static updateUser(): UpdateUserRequest {
    return {
      name: faker.person.fullName(),
      username: faker.internet.username(),
      email: faker.internet.email(),
    };
  }

  /**
   * Generates an update payload with custom overrides.
   * @param overrides - Partial fields to override generated values.
   */
  static updateUserWithOverrides(overrides: Partial<UpdateUserRequest>): UpdateUserRequest {
    return {
      ...UserFactory.updateUser(),
      ...overrides,
    };
  }

  /**
   * Generates multiple user creation payloads.
   * @param count - Number of users to generate.
   */
  static createBulkUsers(count: number): CreateUserRequest[] {
    return Array.from({ length: count }, () => UserFactory.createUser());
  }
}
