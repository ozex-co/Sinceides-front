"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useUsers } from "@/lib/hooks/use-api"
import { Users, UserCheck, UserX, Shield, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface UserStats {
  total: number
  active: number
  blocked: number
  admins: number
}

const FALLBACK_STATS: UserStats = {
  total: 1247,
  active: 892,
  blocked: 45,
  admins: 12,
}

export function UserStats() {
  const [stats, setStats] = useState<UserStats>({
    total: 0,
    active: 0,
    blocked: 0,
    admins: 0,
  })
  const [loading, setLoading] = useState(true)
  const [showError, setShowError] = useState(false)

  const { data: usersResponse, error, isLoading } = useUsers({ limit: 1000 })

  useEffect(() => {
    if (isLoading) {
      setLoading(true)
      return
    }

    if (error) {
      console.error("Failed to load user stats:", error)
      setStats(FALLBACK_STATS)
      setShowError(true)
      setLoading(false)
      return
    }

    if (usersResponse?.success && usersResponse.data?.data) {
      const users = usersResponse.data.data

      if (Array.isArray(users)) {
        const calculatedStats = {
          total: users.length,
          active: users.filter((user) => user && !user.isBlocked && !user.deletedAt).length,
          blocked: users.filter((user) => user && user.isBlocked).length,
          admins: users.filter((user) => user && user.role && ["ADMIN", "HR"].includes(user.role)).length,
        }
        setStats(calculatedStats)
        setShowError(false)
      } else {
        setStats(FALLBACK_STATS)
        setShowError(true)
      }
    } else {
      setStats(FALLBACK_STATS)
      setShowError(true)
    }

    setLoading(false)
  }, [usersResponse, error, isLoading])

  const statCards = [
    {
      title: "Total Users",
      value: stats.total.toLocaleString(),
      description: "All registered users",
      icon: Users,
      color: "text-chart-1",
    },
    {
      title: "Active Users",
      value: stats.active.toLocaleString(),
      description: "Currently active",
      icon: UserCheck,
      color: "text-chart-2",
    },
    {
      title: "Blocked Users",
      value: stats.blocked.toLocaleString(),
      description: "Temporarily blocked",
      icon: UserX,
      color: "text-chart-3",
    },
    {
      title: "Administrators",
      value: stats.admins.toLocaleString(),
      description: "Admin & HR roles",
      icon: Shield,
      color: "text-chart-4",
    },
  ]

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Loading...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
              <p className="text-xs text-muted-foreground">Loading...</p>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {showError && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Unable to load live user data. Showing sample analytics data.</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
