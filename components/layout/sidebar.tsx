"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/auth-context"
import { useNotifications } from "@/contexts/notification-context"
import { getFilteredNavigation, type UserRole } from "@/lib/permissions"
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  BarChart3,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Trophy,
  FileText,
  UserCheck,
  Trash2,
  LogOut,
  Bell,
  FolderOpen,
  Map,
  UserCog,
  X,
} from "lucide-react"

const iconMap = {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  BarChart3,
  Settings,
  HelpCircle,
  Trophy,
  FileText,
  UserCheck,
  Trash2,
  Bell,
  FolderOpen,
  Map,
  UserCog,
}

interface SidebarProps {
  className?: string
  onClose?: () => void
}

export function Sidebar({ className, onClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()

  const navigationItems = user?.role ? getFilteredNavigation(user.role.toLowerCase() as UserRole) : []

  const handleLogout = async () => {
    await logout()
  }

  const handleNavClick = () => {
    if (onClose) {
      onClose()
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-300",
        collapsed ? "w-16" : "w-64 lg:w-64",
        "lg:relative fixed z-50 lg:z-auto",
        className,
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        {!collapsed && <h2 className="text-lg font-semibold text-sidebar-foreground">Sinceides</h2>}
        <div className="flex items-center gap-2">
          {/* Mobile close button */}
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="lg:hidden text-sidebar-foreground hover:bg-sidebar-accent"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          {/* Desktop collapse button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex text-sidebar-foreground hover:bg-sidebar-accent"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href
            const showBadge = item.href === "/dashboard/notifications" && unreadCount > 0
            const IconComponent = iconMap[item.icon as keyof typeof iconMap]

            return (
              <Link key={item.href} href={item.href} onClick={handleNavClick}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground relative",
                    isActive && "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90",
                    collapsed ? "px-2" : "px-3 lg:px-4",
                    "text-sm lg:text-base h-10 lg:h-11",
                  )}
                >
                  <IconComponent className={cn("h-4 w-4 lg:h-5 lg:w-5", !collapsed && "mr-3")} />
                  {!collapsed && <span className="truncate">{item.title}</span>}
                  {showBadge && (
                    <Badge
                      variant="destructive"
                      className={cn(
                        "ml-auto text-xs",
                        collapsed &&
                          "absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center",
                      )}
                    >
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </Badge>
                  )}
                </Button>
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <div className="p-3 border-t border-sidebar-border">
        {!collapsed && user && (
          <div className="mb-3 p-2 rounded-md bg-sidebar-accent/10">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
            <p className="text-xs text-sidebar-foreground/70 truncate">{user.email}</p>
            <p className="text-xs text-sidebar-accent font-medium capitalize">{user.role?.toLowerCase()}</p>
          </div>
        )}
        <Button
          variant="ghost"
          onClick={handleLogout}
          className={cn(
            "w-full text-sidebar-foreground hover:bg-destructive hover:text-destructive-foreground",
            collapsed ? "px-2" : "justify-start",
            "text-sm lg:text-base h-10 lg:h-11",
          )}
        >
          <LogOut className={cn("h-4 w-4 lg:h-5 lg:w-5", !collapsed && "mr-3")} />
          {!collapsed && <span>Logout</span>}
        </Button>
      </div>
    </div>
  )
}
