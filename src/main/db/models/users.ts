
import type { User, UserRole } from "../../../shared/types/user";

/**
 * Enterprise-level factory for User/Staff objects.
 * Handles default values, metadata initialization, and ID generation.
 */
export const createUserModel = (data: Partial<User>): User => {
  const now = new Date().toISOString();
  const username = data.username?.trim() || '';
  

  // 1. Define Default Role
  const defaultRole: UserRole = 'cashier';

  // 2. Build the Model
  return {
    // Generate a unique ID if not provided (e.g., 'user_123456789')
    _id: data._id || `user_${crypto.randomUUID()}`,
    _rev: data._rev,
    type: 'user',

    // Core Identity
    username,
    normUsername: username.toLowerCase(),
    fullName: data.fullName || 'New Staff Member',
    normName: data.fullName?.toLowerCase() || 'new staff member',
    email: data.email || '',
    password: data.password || '', // This should be hashed before calling the model
    pin: data.pin || '',
    phone: data.phone || '',
    
    // Authorization

    role: data.role || defaultRole,
    status: data.status || 'active',

    // Enterprise Audit Metadata
    metadata: {
      createdAt: data.metadata?.createdAt || now,
      updatedAt: now,
      isDeleted: data.metadata?.isDeleted || false,
      lastLogin: data.metadata?.lastLogin || undefined,
    },
  };
};