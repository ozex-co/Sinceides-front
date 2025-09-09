"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/auth-context"
import { apiClient } from "@/lib/api-client"
import type { DashboardStats } from "@/types/analytics"
import { Users, BookOpen, GraduationCap, TrendingUp, Loader2, AlertCircle } from "lucide-react"

interface ActivityItem {
  id: string
  type: "user_registered" | "course_completed" | "lesson_created"
  title: string
  description: string
  timestamp: string
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)

        const statsResponse = await apiClient.getDashboardStats()

        if (statsResponse.success && statsResponse.data) {
          setStats(statsResponse.data)

          if (statsResponse.data.recentActivities) {
            setActivities(statsResponse.data.recentActivities)
          } else {
            setActivities([])
          }
        } else {
          throw new Error("Failed to load dashboard statistics")
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard data")
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const getStatsCards = () => {
    if (!stats) return []

    const safeStats = {
      totalUsers: stats.totalUsers ?? 0,
      activeUsers: stats.activeUsers ?? 0,
      publishedCourses: stats.publishedCourses ?? 0,
      totalCourses: stats.totalCourses ?? 0,
      totalEnrollments: stats.totalEnrollments ?? 0,
      completedEnrollments: stats.completedEnrollments ?? 0,
      averageCompletionRate: stats.averageCompletionRate ?? 0,
    }

    return [
      {
        title: "Total Users",
        value: safeStats.totalUsers.toLocaleString(),
        description: `${safeStats.activeUsers.toLocaleString()} active this month`,
        icon: Users,
        color: "text-chart-1",
      },
      {
        title: "Active Courses",
        value: safeStats.publishedCourses.toLocaleString(),
        description: `${safeStats.totalCourses} total courses`,
        icon: BookOpen,
        color: "text-chart-2",
      },
      {
        title: "Total Enrollments",
        value: safeStats.totalEnrollments.toLocaleString(),
        description: `${safeStats.completedEnrollments.toLocaleString()} completed`,
        icon: GraduationCap,
        color: "text-chart-3",
      },
      {
        title: "Completion Rate",
        value: `${safeStats.averageCompletionRate.toFixed(1)}%`,
        description: "Average across all courses",
        icon: TrendingUp,
        color: "text-chart-4",
      },
    ]
  }

  const getActivityColor = (type: ActivityItem["type"]) => {
    switch (type) {
      case "user_registered":
        return "bg-chart-1"
      case "course_completed":
        return "bg-chart-2"
      case "lesson_created":
        return "bg-chart-3"
      default:
        return "bg-muted"
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Loading...</CardTitle>
                <Loader2 className="h-4 w-4 animate-spin" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">-</div>
                <p className="text-xs text-muted-foreground">Loading...</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground text-red-600">Error loading dashboard: {error}</p>
        </div>

        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <p className="text-lg font-medium text-destructive">Dashboard Unavailable</p>
          <p className="text-sm text-muted-foreground mt-1">Unable to load dashboard statistics</p>
        </div>
      </div>
    )
  }

  const statsCards = getStatsCards()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name}</h1>
        <p className="text-muted-foreground">Here's what's happening with your platform today.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest actions across your platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activities.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No recent activity available</p>
                </div>
              ) : (
                activities.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-4">
                    <div className={`w-2 h-2 ${getActivityColor(activity.type)} rounded-full`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks for your role</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {user?.role === "ADMIN" && (
                <>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    Create New User
                  </button>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    View System Analytics
                  </button>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    Manage Permissions
                  </button>
                </>
              )}
              {user?.role === "INSTRUCTOR" && (
                <>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    Create New Course
                  </button>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    Add Lesson
                  </button>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    View Student Progress
                  </button>
                </>
              )}
              {user?.role === "HR" && (
                <>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    Manage Users
                  </button>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    Assign Instructors
                  </button>
                  <button className="w-full text-left p-2 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors">
                    Generate Reports
                  </button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
