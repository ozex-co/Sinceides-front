"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Loader2 } from "lucide-react"
import { lazy, Suspense } from "react"

const Sidebar = lazy(() => import("@/components/layout/sidebar").then((mod) => ({ default: mod.Sidebar })))
const Header = lazy(() => import("@/components/layout/header").then((mod) => ({ default: mod.Header })))

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isAuthenticated, isLoading, user } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !isLoading) {
      if (!isAuthenticated) {
        router.replace("/")
      }
    }
  }, [isAuthenticated, isLoading, router, mounted])

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // Check if user has admin/management role
  const allowedRoles = ["admin", "instructor", "hr", "support"]
  if (!allowedRoles.includes(user.role.toLowerCase())) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="text-center">
          <h1 className="text-xl md:text-2xl font-bold text-destructive mb-2">Access Denied</h1>
          <p className="text-sm md:text-base text-muted-foreground">You don't have permission to access this area.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <div className="hidden lg:block">
        <Suspense fallback={<div className="w-64 bg-sidebar border-r border-sidebar-border" />}>
          <Sidebar />
        </Suspense>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 h-full">
            <Suspense fallback={<div className="w-64 h-full bg-sidebar" />}>
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </Suspense>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Suspense fallback={<div className="h-16 bg-background border-b" />}>
          <Header onMenuClick={() => setSidebarOpen(true)} />
        </Suspense>
        <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  )
}
