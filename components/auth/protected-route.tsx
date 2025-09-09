"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import type { UserRole } from "@/lib/permissions"
import { Loader2 } from "lucide-react"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRoles?: UserRole[]
  fallbackPath?: string
}

export function ProtectedRoute({ children, requiredRoles = [], fallbackPath = "/dashboard" }: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push("/auth/login")
        return
      }

      if (requiredRoles.length > 0 && user?.role) {
        const userRole = user.role.toLowerCase() as UserRole
        if (!requiredRoles.includes(userRole)) {
          router.push(fallbackPath)
          return
        }
      }
    }
  }, [isLoading, isAuthenticated, user, requiredRoles, router, fallbackPath])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (requiredRoles.length > 0 && user?.role) {
    const userRole = user.role.toLowerCase() as UserRole
    if (!requiredRoles.includes(userRole)) {
      return null
    }
  }

  return <>{children}</>
}
