export type UserRole = 'admin' | 'manager' | 'cashier'

export interface User {
  _id: string
  _rev?: string
  type: 'user'
  username: string
  fullName: string
  normName?: string
  normUsername?: string
  role: UserRole
  email: string
  password?: string // Usually hashed
  pin: string
  phone: string
  status: 'active' | 'inactive'
  metadata: {
    createdAt: string
    updatedAt: string
    isDeleted: boolean
    lastLogin?: string
  }
}

export interface Customer {
  _id: string
  _rev?: string
  type: 'customer'
  fullName: string
  metadata: {
    createdAt: string
    updatedAt: string
    isDeleted: boolean
  }
}

export interface SupplierAddress {
  street: string
  city: string
}

export interface SupplierMetadata {
  createdAt: string
  updatedAt: string
  isDeleted: boolean
}
// shared/types.ts

export interface Supplier {
  _id: string
  _rev?: string
  type: 'supplier'
  name: string
  nameLower?: string 
  code?: string // e.g., "SUP-101"
  codeLower?: string 
  contactPerson: string
  description: string
  email: string
  phone: string
  address: SupplierAddress
  status: 'active' | 'inactive'
  metadata: SupplierMetadata
}
