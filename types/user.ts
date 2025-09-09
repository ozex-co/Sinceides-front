export interface User {
  id: string
  name: string
  email: string
  phoneNumber?: string
  role: "ADMIN" | "INSTRUCTOR" | "HR" | "SUPPORT" | "STUDENT"
  isBlocked: boolean
  deletedAt?: string | null
  createdAt: string
  updatedAt: string
  lastLoginAt?: string
  profileImage?: string
}

export interface UserFormData {
  name: string
  email: string
  phoneNumber?: string
  role: User["role"]
  password?: string
}

export interface UserFilters {
  role?: User["role"] | "ALL"
  status?: "ACTIVE" | "BLOCKED" | "DELETED" | "ALL"
  search?: string
}
