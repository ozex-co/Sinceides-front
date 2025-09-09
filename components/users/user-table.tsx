"use client"

import { useState, useMemo } from "react"
import { apiClient } from "../../lib/api-client"
import { useUsers } from "@/lib/hooks/use-api"
import type { User, SearchFilters } from "@/lib/api-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useNotifications } from "@/contexts/notification-context"
import {
  MoreHorizontal,
  Search,
  UserPlus,
  Shield,
  ShieldOff,
  Trash2,
  RotateCcw,
  FileText,
  Edit,
  Download,
  Loader2,
} from "lucide-react"
import { lazy, Suspense } from "react"
import { format } from "date-fns"
import { addInfoNotification } from "@/lib/notifications"

const UserDialog = lazy(() => import("./user-dialog").then((mod) => ({ default: mod.UserDialog })))

interface UserFilters {
  role?: User["role"] | "ALL"
  status?: "ACTIVE" | "BLOCKED" | "DELETED" | "ALL"
  search?: string
}

export function UserTable() {
  const [filters, setFilters] = useState<UserFilters>({ role: "ALL", status: "ALL" })
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const { addSuccessNotification, addErrorNotification } = useNotifications()

  const searchFilters: SearchFilters = useMemo(
    () => ({
      role: filters.role === "ALL" ? undefined : filters.role,
      query: searchTerm.trim() || undefined,
      limit: 50,
    }),
    [filters.role, searchTerm],
  )

  const { data: usersResponse, error, isLoading, mutate: refetchUsers } = useUsers(searchFilters)

  const users = useMemo(() => {
    try {
      if (!usersResponse) return []

      if (usersResponse.success && usersResponse.data) {
        const responseData = usersResponse.data

        if (responseData.users && Array.isArray(responseData.users)) {
          return responseData.users
        }

        if (Array.isArray(responseData)) {
          return responseData
        }
      }

      if (Array.isArray(usersResponse)) {
        return usersResponse
      }

      console.warn("Unexpected users response structure:", usersResponse)
      return []
    } catch (error) {
      console.error("Error processing users data:", error)
      return []
    }
  }, [usersResponse])

  const handleUserAction = async (action: string, userId: string, userName: string) => {
    if (!userId || actionLoading) return

    try {
      setActionLoading(userId)
      let response

      switch (action) {
        case "block":
          response = await apiClient.blockUser(userId)
          break
        case "unblock":
          response = await apiClient.unblockUser(userId)
          break
        case "delete":
          response = await apiClient.deleteUser(userId)
          break
        case "restore":
          response = await apiClient.restoreUser(userId)
          break
        default:
          throw new Error(`Unknown action: ${action}`)
      }

      if (response && response.success !== false) {
        addSuccessNotification(`User ${userName} has been ${action}ed successfully`)
        await refetchUsers()
      } else {
        throw new Error(`Failed to ${action} user: ${response?.message || "Unknown error"}`)
      }
    } catch (error) {
      console.error(`Error during ${action} user:`, error)
      const errorMessage = error instanceof Error ? error.message : `Failed to ${action} user`
      addErrorNotification(new Error(errorMessage))
    } finally {
      setActionLoading(null)
    }
  }

  const handleEditUser = (user: User) => {
    if (!user?.id) {
      addErrorNotification(new Error("Invalid user data"))
      return
    }
    setSelectedUser(user)
    setDialogOpen(true)
  }

  const handleCreateUser = () => {
    setSelectedUser(null)
    setDialogOpen(true)
  }

  const handleGenerateReport = async (user: User) => {
    if (!user?.id) {
      addErrorNotification(new Error("Invalid user data"))
      return
    }

    try {
      setActionLoading(`report-${user.id}`)
      const response = await apiClient.getUserReport(user.id)

      if (response && response.success !== false) {
        addSuccessNotification(`Report generated for ${user.name}`)
      } else {
        throw new Error("Failed to generate report")
      }
    } catch (error) {
      console.error("Error generating report:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to generate report"
      addErrorNotification(new Error(errorMessage))
    } finally {
      setActionLoading(null)
    }
  }

  const filteredUsers = useMemo(() => {
    if (!Array.isArray(users)) return []

    return users.filter((user) => {
      if (!user || typeof user !== "object") return false

      const matchesStatus =
        filters.status === "ALL" ||
        (filters.status === "ACTIVE" && !user.isBlocked && !user.deletedAt) ||
        (filters.status === "BLOCKED" && user.isBlocked) ||
        (filters.status === "DELETED" && user.deletedAt)

      return matchesStatus
    })
  }, [users, filters.status])

  const getRoleBadgeVariant = (role: User["role"]) => {
    switch (role) {
      case "ADMIN":
        return "default"
      case "INSTRUCTOR":
        return "secondary"
      case "HR":
        return "outline"
      case "SUPPORT":
        return "outline"
      default:
        return "secondary"
    }
  }

  const getStatusBadge = (user: User) => {
    if (!user) return <Badge variant="secondary">Unknown</Badge>

    if (user.deletedAt) {
      return <Badge variant="destructive">Deleted</Badge>
    }
    if (user.isBlocked) {
      return <Badge variant="secondary">Blocked</Badge>
    }
    return <Badge variant="default">Active</Badge>
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="text-center space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div>
              <CardTitle className="text-xl md:text-2xl lg:text-3xl">User Management</CardTitle>
              <CardDescription className="text-sm md:text-base">
                Manage platform users and their permissions
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  addInfoNotification("Export functionality will be available soon")
                }}
                size="sm"
                className="w-full sm:w-auto"
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
              <Button onClick={handleCreateUser} size="sm" className="w-full sm:w-auto">
                <UserPlus className="mr-2 h-4 w-4" />
                Add User
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div>
              <CardTitle className="text-xl md:text-2xl lg:text-3xl">User Management</CardTitle>
              <CardDescription className="text-sm md:text-base">
                Manage platform users and their permissions
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  addInfoNotification("Export functionality will be available soon")
                }}
                size="sm"
                className="w-full sm:w-auto"
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
              <Button onClick={handleCreateUser} size="sm" className="w-full sm:w-auto">
                <UserPlus className="mr-2 h-4 w-4" />
                Add User
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4 mb-6">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Select
                value={filters.role}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, role: value as any }))}
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Roles</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="INSTRUCTOR">Instructor</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="SUPPORT">Support</SelectItem>
                  <SelectItem value="STUDENT">Student</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.status}
                onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value as any }))}
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="BLOCKED">Blocked</SelectItem>
                  <SelectItem value="DELETED">Deleted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[120px] md:min-w-[150px]">Name</TableHead>
                  <TableHead className="min-w-[180px] md:min-w-[200px]">Email</TableHead>
                  <TableHead className="min-w-[100px] md:min-w-[120px] hidden sm:table-cell">Phone</TableHead>
                  <TableHead className="min-w-[80px] md:min-w-[100px]">Role</TableHead>
                  <TableHead className="min-w-[70px] md:min-w-[80px]">Status</TableHead>
                  <TableHead className="min-w-[90px] md:min-w-[100px] hidden md:table-cell">Created</TableHead>
                  <TableHead className="w-[60px] md:w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading users...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="space-y-2">
                        <p className="text-muted-foreground">No users found</p>
                        {searchTerm && (
                          <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => {
                    if (!user || !user.id) return null

                    return (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium text-sm md:text-base">
                          <div className="truncate max-w-[100px] md:max-w-none">{user.name || "N/A"}</div>
                        </TableCell>
                        <TableCell className="text-sm md:text-base">
                          <div className="truncate max-w-[150px] md:max-w-none">{user.email || "N/A"}</div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-sm md:text-base">
                          {user.phoneNumber || "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(user.role)} className="text-xs">
                            {user.role || "STUDENT"}
                          </Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(user)}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">
                          {user.createdAt ? format(new Date(user.createdAt), "MMM dd, yyyy") : "-"}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0" disabled={actionLoading === user.id}>
                                {actionLoading === user.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <MoreHorizontal className="h-4 w-4" />
                                )}
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditUser(user)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>

                              {!user.deletedAt && (
                                <>
                                  {user.isBlocked ? (
                                    <DropdownMenuItem
                                      onClick={() => handleUserAction("unblock", user.id, user.name)}
                                      disabled={actionLoading === user.id}
                                    >
                                      <ShieldOff className="mr-2 h-4 w-4" />
                                      Unblock
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem
                                      onClick={() => handleUserAction("block", user.id, user.name)}
                                      disabled={actionLoading === user.id}
                                    >
                                      <Shield className="mr-2 h-4 w-4" />
                                      Block
                                    </DropdownMenuItem>
                                  )}

                                  <DropdownMenuItem
                                    onClick={() => handleUserAction("delete", user.id, user.name)}
                                    className="text-destructive"
                                    disabled={actionLoading === user.id}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </>
                              )}

                              {user.deletedAt && (
                                <DropdownMenuItem
                                  onClick={() => handleUserAction("restore", user.id, user.name)}
                                  disabled={actionLoading === user.id}
                                >
                                  <RotateCcw className="mr-2 h-4 w-4" />
                                  Restore
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuItem
                                onClick={() => handleGenerateReport(user)}
                                disabled={actionLoading === `report-${user.id}`}
                              >
                                <FileText className="mr-2 h-4 w-4" />
                                Generate Report
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {dialogOpen && (
        <Suspense fallback={<div>Loading dialog...</div>}>
          <UserDialog
            user={selectedUser}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onSuccess={() => {
              refetchUsers()
              setDialogOpen(false)
            }}
          />
        </Suspense>
      )}
    </div>
  )
}
