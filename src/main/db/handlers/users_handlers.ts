import { ipcMain } from 'electron'
import { createUserModel } from '../models/users'
import type { User } from '../../../shared/types/user'
import bcrypt from 'bcryptjs'
import db from '..'
// Standardized Enterprise Response Wrapper (Ensure this is imported or defined)
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  timestamp: string
}

const handleResponse = async <T>(
  operation: () => Promise<T>
): Promise<ApiResponse<T>> => {
  try {
    const result = await operation()
    return { success: true, data: result, timestamp: new Date().toISOString() }
  } catch (error: unknown) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Database error',
      timestamp: new Date().toISOString(),
    }
  }
}

export function registerUsersHandlers() {
  // 1. CREATE / UPDATE (Upsert)
  ipcMain.handle('users:save', async (_, userData: Partial<User>) => {
    return handleResponse(async () => {
      // --- A. UNIQUENESS & VALIDATION ---

      // 1. PIN Uniqueness (Essential for POS)
      if (userData.pin) {
        if (!/^\d{4}$/.test(userData.pin))
          throw new Error('PIN must be 4 digits.')

        const existingPin = await db.find({
          selector: { type: 'user', pin: userData.pin },
        })

        if (existingPin.docs.some((doc) => doc._id !== userData._id)) {
          throw new Error(
            'This security PIN is already assigned to another staff member.'
          )
        }
      }

      // 2. Username Uniqueness
      if (userData.username) {
        const existingUser = await db.find({
          selector: { type: 'user', username: userData.username },
        })

        if (existingUser.docs.some((doc) => doc._id !== userData._id)) {
          throw new Error(
            `The username "${userData.username}" is already taken.`
          )
        }
      }

      // --- B. REVISION & DATA PROTECTION ---

      let finalDoc: User

      if (userData._id) {
        // UPDATE: Fetch latest rev to prevent 409 Conflict
        const existing = await db.get<User>(userData._id)

        // Handle Password Hashing (only if it changed)
        let password = userData.password || existing.password
        if (userData.password && !userData.password.startsWith('$2a$')) {
          password = await bcrypt.hash(userData.password, 10)
        }

        finalDoc = {
          ...existing,
          ...userData,
          password,
          _rev: existing._rev,
          metadata: {
            ...existing.metadata,
            updatedAt: new Date().toISOString(),
          },
        }
      } else {
        // CREATE: New Model
        if (userData.password) {
          userData.password = await bcrypt.hash(userData.password, 10)
        }
        finalDoc = createUserModel(userData)
      }

      const res = await db.put(finalDoc)
      return res
    })
  })

  // 2. SEARCH & LIST (Indexed)
  ipcMain.handle('users:list', async (_, filters = {}) => {
    return handleResponse(async () => {
      const { searchTerm, role } = filters
      const includeDeleted = !!filters.includeDeleted

      const baseSelector: any = {
        type: 'user',
        ...(role && role !== 'all' && { role }),
      }

      baseSelector['metadata.isDeleted'] = includeDeleted
        ? { $gte: false }
        : false

      let docs: User[] = []

      if (searchTerm && searchTerm.trim() !== '') {
        const term = searchTerm.trim().toLowerCase()
        const rangeEnd = term + '\uffff'

        const [nameResult, usernameResult] = await Promise.all([
          db.find({
            selector: {
              ...baseSelector,
              normName: { $gte: term, $lte: rangeEnd },
            },
            sort: ['type', 'metadata.isDeleted', 'normName'],
            use_index: 'idx-staff-name',
          }),

          db.find({
            selector: {
              ...baseSelector,
              normUsername: { $gte: term, $lte: rangeEnd },
            },
            sort: ['type', 'metadata.isDeleted', 'normUsername'],
            use_index: 'idx-staff-username',
          }),
        ])

        const combined = [...nameResult.docs, ...usernameResult.docs]

        const uniqueMap = new Map(combined.map((d: any) => [d._id, d]))
        docs = Array.from(uniqueMap.values()) as User[]
      } else {
        const result = await db.find({
          selector: baseSelector,
          sort: ['type', 'metadata.isDeleted'],
          use_index: 'idx-staff-list',
        })

        docs = result.docs as User[]
      }

      return docs.sort((a, b) =>
        (a.normName || '').localeCompare(b.normName || '')
      )
    })
  })

  // 3. AUTH: VERIFY PIN (Speed is critical here)
  ipcMain.handle('auth:verify-pin', async (_, pin: string) => {
    try {
      const result = await db.find({
        selector: {
          type: 'user',
          pin: pin,
          'metadata.isDeleted': false,
          status: 'active',
        },
        use_index: 'login-lookup',
      })

      if (result.docs.length > 0) {
        const user = result.docs[0] as User

        // Update last login timestamp without triggering a full model rebuild
        //user.lastLogin = new Date().toISOString();
        await db.put(user)

        // Never send pin/password back to the frontend session
        const { pin: _p, password: _pw, ...sessionUser } = user
        return sessionUser
      }
      return null
    } catch (error) {
      console.error('PIN Auth Error:', error)
      return null
    }
  })

  //DELETE
  ipcMain.handle('users:delete-soft', async (_, id) => {
    return handleResponse(async () => {
      const doc = await db.get<User>(id)
      doc.status = 'inactive'
      doc.metadata.isDeleted = true
      doc.metadata.updatedAt = new Date().toISOString()
      return await db.put(doc)
    })
  })

  //restore
  ipcMain.handle('users:restore', async (_, id: string) => {
    return handleResponse(async () => {
      console.log(`--- ♻️ RESTORE START ---`)
      console.log(`📥 Received ID: ${id}`)

      if (!id || typeof id !== 'string') {
        throw new Error(`Invalid ID received: ${id}`)
      }

      const doc = await db.get<User>(id)
      const now = new Date().toISOString()

      if (!doc.metadata) {
        doc.metadata = { isDeleted: true, createdAt: now, updatedAt: now }
      }

      // Since this is the 'restore' channel, we ALWAYS set isDeleted to false
      doc.metadata.isDeleted = false
      doc.metadata.updatedAt = now
      doc.status = 'active'

      const response = await db.put(doc)
      console.log(`✅ User ${id} restored successfully.`)
      console.log(`--- 🏁 RESTORE END ---`)

      return response
    })
  })
}
