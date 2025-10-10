/**
 * Example of how to use the new API client with automatic token refresh
 */

import { apiClient } from '@/lib/api-client';

// Example: Fetching users with automatic token refresh
export async function fetchUsers(page: number = 1, limit: number = 10) {
  const response = await apiClient.get(`/api/admin/users?page=${page}&limit=${limit}`);
  
  if (response.success) {
    return response.data;
  } else {
    console.error('Failed to fetch users:', response.error);
    throw new Error(response.error);
  }
}

// Example: Creating a new user
export async function createUser(userData: {
  email: string;
  username: string;
  password: string;
  role: string;
  job_title: string;
  phone_number: string;
}) {
  const response = await apiClient.post('/api/admin/users', userData);
  
  if (response.success) {
    return response.data;
  } else {
    console.error('Failed to create user:', response.error);
    throw new Error(response.error);
  }
}

// Example: Updating a user
export async function updateUser(userId: string, updateData: any) {
  const response = await apiClient.put(`/api/admin/users/${userId}`, updateData);
  
  if (response.success) {
    return response.data;
  } else {
    console.error('Failed to update user:', response.error);
    throw new Error(response.error);
  }
}

// Example: Deleting a user
export async function deleteUser(userId: string) {
  const response = await apiClient.delete(`/api/admin/users/${userId}`);
  
  if (response.success) {
    return response.data;
  } else {
    console.error('Failed to delete user:', response.error);
    throw new Error(response.error);
  }
}
