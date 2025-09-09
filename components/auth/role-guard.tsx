"use client"

import type React from "react"

import { useAuth } from "@/contexts/auth-context"
import { hasPermission, type UserRole } from "@/lib/permissions"

interface RoleGuardProps {
  children: React.ReactNode
  resource: string
  action: string
  fallback?: React.ReactNode
}

export function RoleGuard({ children, resource, action, fallback = null }: RoleGuardProps) {
  const { user } = useAuth()

  if (!user?.role) {
    return <>{fallback}</>
  }

  const userRole = user.role.toLowerCase() as UserRole
  const hasAccess = hasPermission(userRole, resource, action)

  if (!hasAccess) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
