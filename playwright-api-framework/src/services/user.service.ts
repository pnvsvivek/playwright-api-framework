/**
 * User domain service.
 * Responsibility: Orchestrate User business workflows using UserClient.
 *
 * This service encapsulates multi-step operations and provides a clean API
 * for test classes. It does NOT contain assertions or direct HTTP calls.
 */

import { UserClient } from '../clients/user.client.js';
import { UserFactory } from '../factories/user.factory.js';
import { BaseService } from './base.service.js';
import type { ApiResponse } from '../core/api.response.js';
import type {
  User,
  CreateUserRequest,
  CreateUserResponse,
  UpdateUserRequest,
  UpdateUserResponse,
} from '../models/user.model.js';

export class UserService extends BaseService {
  private readonly userClient: UserClient;

  constructor(userClient: UserClient) {
    super('UserService');
    this.userClient = userClient;
  }

  /**
   * Retrieves a single user's details.
   * @param userId - The user ID.
   */
  async getUserDetails(userId: number): Promise<ApiResponse<User>> {
    this.logger.info(`Fetching user details for userId: ${userId}`);
    return this.userClient.getUser(userId);
  }

  /**
   * Retrieves the list of all users.
   */
  async listUsers(): Promise<ApiResponse<User[]>> {
    this.logger.info('Listing users');
    return this.userClient.listUsers();
  }

  /**
   * Creates a new user with generated test data.
   * Uses UserFactory to generate random data.
   */
  async createNewUser(): Promise<ApiResponse<CreateUserResponse>> {
    const userData = UserFactory.createUser();
    this.logger.info(`Creating new user: ${userData.name}`);
    return this.userClient.createUser(userData);
  }

  /**
   * Creates a new user with specific data.
   * @param data - User creation payload.
   */
  async createUser(data: CreateUserRequest): Promise<ApiResponse<CreateUserResponse>> {
    this.logger.info(`Creating user: ${data.name}`);
    return this.userClient.createUser(data);
  }

  /**
   * Multi-step workflow: Creates a user, then retrieves users list.
   * Returns both the creation response and the list response.
   */
  async createAndListUsers(): Promise<{
    createResponse: ApiResponse<CreateUserResponse>;
    listResponse: ApiResponse<User[]>;
  }> {
    this.logger.info('Executing create-and-list workflow.');

    const createResponse = await this.createNewUser();
    const listResponse = await this.listUsers();

    return { createResponse, listResponse };
  }

  /**
   * Updates a user with full replacement (PUT).
   * @param userId - The user ID.
   * @param data - Updated user data.
   */
  async updateUser(
    userId: number,
    data: UpdateUserRequest
  ): Promise<ApiResponse<UpdateUserResponse>> {
    this.logger.info(`Updating user ${userId}`);
    return this.userClient.updateUser(userId, data);
  }

  /**
   * Partially updates a user (PATCH).
   * @param userId - The user ID.
   * @param data - Partial user data.
   */
  async patchUser(
    userId: number,
    data: UpdateUserRequest
  ): Promise<ApiResponse<UpdateUserResponse>> {
    this.logger.info(`Patching user ${userId}`);
    return this.userClient.patchUser(userId, data);
  }

  /**
   * Deletes a user.
   * @param userId - The user ID.
   */
  async deleteUser(userId: number): Promise<ApiResponse<Record<string, never>>> {
    this.logger.info(`Deleting user ${userId}`);
    return this.userClient.deleteUser(userId);
  }

  /**
   * Multi-step workflow: Updates a user with generated data.
   * @param userId - The user ID.
   */
  async updateUserWithGeneratedData(
    userId: number
  ): Promise<ApiResponse<UpdateUserResponse>> {
    const updateData = UserFactory.updateUser();
    this.logger.info(`Updating user ${userId} with generated data: ${updateData.name}`);
    return this.userClient.updateUser(userId, updateData);
  }
}
