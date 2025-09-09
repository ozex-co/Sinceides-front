"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ApiClient } from "@/lib/api"
import type { DashboardStats } from "@/types/analytics"
import {
  Users,
  BookOpen,
  TrendingUp,
  DollarSign,
  GraduationCap,
  Star,
  Activity,
  Target,
  AlertCircle,
} from "lucide-react"

export function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true)
        setError(null)
        const apiClient = ApiClient.getInstance()
        const response = await apiClient.getDashboardStats()

        if (response.success && response.data) {
          setStats(response.data)
        } else {
          throw new Error(response.error || "Failed to load dashboard statistics")
        }
      } catch (error) {
        console.error("Failed to load dashboard stats:", error)
        setError(error instanceof Error ? error.message : "Failed to load dashboard statistics")
      } finally {
        setLoading(false)
      }
    }

    loadStats()
  }, [])

  const statCards = useMemo(() => {
    if (!stats) return []

    return [
      {
        title: "Total Users",
        value: stats.totalUsers.toLocaleString(),
        description: `${stats.activeUsers.toLocaleString()} active this month`,
        icon: Users,
        color: "text-chart-1",
        change: "+12%",
      },
      {
        title: "Published Courses",
        value: stats.publishedCourses.toLocaleString(),
        description: `${stats.totalCourses} total courses`,
        icon: BookOpen,
        color: "text-chart-2",
        change: "+3",
      },
      {
        title: "Total Enrollments",
        value: stats.totalEnrollments.toLocaleString(),
        description: `${stats.completedEnrollments.toLocaleString()} completed`,
        icon: GraduationCap,
        color: "text-chart-3",
        change: "+18%",
      },
      {
        title: "Monthly Revenue",
        value: `$${stats.monthlyRevenue.toLocaleString()}`,
        description: `$${stats.totalRevenue.toLocaleString()} total`,
        icon: DollarSign,
        color: "text-chart-4",
        change: "+23%",
      },
      {
        title: "Completion Rate",
        value: `${stats.averageCompletionRate}%`,
        description: "Average across all courses",
        icon: Target,
        color: "text-chart-1",
        change: "+5%",
      },
      {
        title: "Average Rating",
        value: stats.averageRating.toFixed(1),
        description: "Student satisfaction",
        icon: Star,
        color: "text-chart-2",
        change: "+0.2",
      },
      {
        title: "Active Learners",
        value: stats.activeUsers.toLocaleString(),
        description: "Learning this month",
        icon: Activity,
        color: "text-chart-3",
        change: "+8%",
      },
      {
        title: "Success Rate",
        value: `${Math.round((stats.completedEnrollments / stats.totalEnrollments) * 100)}%`,
        description: "Course completion success",
        icon: TrendingUp,
        color: "text-chart-4",
        change: "+4%",
      },
    ]
  }, [stats])

  const loadingSkeleton = useMemo(
    () => (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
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
    ),
    [],
  )

  if (loading) {
    return loadingSkeleton
  }

  if (error) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="col-span-full">
          <CardContent className="flex items-center justify-center py-8">
            <div className="text-center">
              <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Failed to load dashboard statistics</p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="col-span-full">
          <CardContent className="flex items-center justify-center py-8">
            <p className="text-sm text-muted-foreground">No dashboard data available</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">
              {stat.description}
              <span className="text-green-600 ml-2">{stat.change}</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
