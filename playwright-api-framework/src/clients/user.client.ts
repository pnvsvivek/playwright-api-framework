/**
 * User domain API client.
 * Responsibility: Map User API endpoints to typed method calls.
 *
 * Each method corresponds to a single API endpoint.
 * NO assertions, NO business logic — only request delegation.
 *
 * Endpoints (JSONPlaceholder):
 * - GET    /users        → listUsers
 * - GET    /users/{id}   → getUser
 * - POST   /users        → createUser
 * - PUT    /users/{id}   → updateUser
 * - PATCH  /users/{id}   → patchUser
 * - DELETE /users/{id}   → deleteUser
 */

import { BaseClient } from './base.client.js';
import { ApiResponse } from '../core/api.response.js';
import type {
  User,
  CreateUserRequest,
  CreateUserResponse,
  UpdateUserRequest,
  UpdateUserResponse,
} from '../models/user.model.js';

export class UserClient extends BaseClient {
  private readonly basePath = '/users';

  /**
   * GET /users — Retrieve list of all users.
   * JSONPlaceholder returns a flat array (no pagination).
   */
  async listUsers(): Promise<ApiResponse<User[]>> {
    return this.get<User[]>(this.basePath);
  }

  /**
   * GET /users/{id} — Retrieve a single user by ID.
   * JSONPlaceholder returns the User object directly (no wrapper).
   * @param userId - The user ID.
   */
  async getUser(userId: number): Promise<ApiResponse<User>> {
    return this.get<User>(`${this.basePath}/${userId}`);
  }

  /**
   * POST /users — Create a new user.
   * @param data - User creation payload.
   */
  async createUser(data: CreateUserRequest): Promise<ApiResponse<CreateUserResponse>> {
    return this.post<CreateUserResponse>(this.basePath, { data });
  }

  /**
   * PUT /users/{id} — Full update of a user.
   * @param userId - The user ID.
   * @param data - Updated user data.
   */
  async updateUser(
    userId: number,
    data: UpdateUserRequest
  ): Promise<ApiResponse<UpdateUserResponse>> {
    return this.put<UpdateUserResponse>(`${this.basePath}/${userId}`, { data });
  }

  /**
   * PATCH /users/{id} — Partial update of a user.
   * @param userId - The user ID.
   * @param data - Partial user data to update.
   */
  async patchUser(
    userId: number,
    data: UpdateUserRequest
  ): Promise<ApiResponse<UpdateUserResponse>> {
    return this.patch<UpdateUserResponse>(`${this.basePath}/${userId}`, { data });
  }

  /**
   * DELETE /users/{id} — Delete a user.
   * JSONPlaceholder returns 200 with empty object (not 204).
   * @param userId - The user ID.
   */
  async deleteUser(userId: number): Promise<ApiResponse<Record<string, never>>> {
    return this.delete<Record<string, never>>(`${this.basePath}/${userId}`);
  }
}
