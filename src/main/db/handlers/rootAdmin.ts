import db from '..' // path to your pouchdb instance
import type { User } from '../../../shared/types/user'

export async function seedDefaultAdmin() {
  try {
    // Check if any active user exists
    const result = await db.find({
      selector: { type: 'user', role: 'admin', 'metadata.isDeleted': false },
      limit: 1
    });

    if (result.docs.length === 0) {
      console.log('🚀 No admin found. Seeding default user...');

      const now = new Date().toISOString();
      const defaultAdmin: User = {
        _id: 'user_admin_001',
        type: 'user',
        username: 'admin',
        fullName: 'System Administrator',
        normName: 'system administrator',
        normUsername: 'admin',
        role: 'admin', // Ensure this matches your UserRole type
        email: 'tivaldevelopers@gmail.com',
        pin: '1234', // Default PIN for login
        phone: '0798170323',
        status: 'active',
        metadata: {
          createdAt: now,
          updatedAt: now,
          isDeleted: false,
        }
      };

      await db.put(defaultAdmin);
      console.log('✅ Default admin created. PIN: 1234');
    }
  } catch (error) {
    console.error('❌ Error seeding default user:', error);
  }
}