import { type NextRequest, NextResponse } from "next/server"
import type { DashboardStats } from "@/types/analytics"

// Mock data for demonstration - replace with actual database queries
const mockDashboardStats: DashboardStats & { recentActivities: any[] } = {
  totalUsers: 1247,
  activeUsers: 892,
  totalCourses: 45,
  publishedCourses: 38,
  totalEnrollments: 3421,
  completedEnrollments: 1876,
  totalRevenue: 125000,
  monthlyRevenue: 18500,
  averageCompletionRate: 74.2,
  averageRating: 4.6,
  recentActivities: [
    {
      id: "1",
      type: "user_registered",
      title: "New User Registration",
      description: "Sarah Johnson joined the platform",
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 minutes ago
    },
    {
      id: "2",
      type: "course_completed",
      title: "Course Completed",
      description: "Mike Chen completed 'Advanced React Patterns'",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 minutes ago
    },
    {
      id: "3",
      type: "lesson_created",
      title: "New Lesson Added",
      description: "Instructor added 'State Management' to React course",
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2 hours ago
    },
    {
      id: "4",
      type: "user_registered",
      title: "New User Registration",
      description: "Alex Rivera joined the platform",
      timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hours ago
    },
    {
      id: "5",
      type: "course_completed",
      title: "Course Completed",
      description: "Emma Davis completed 'JavaScript Fundamentals'",
      timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), // 4 hours ago
    },
  ],
}

export async function GET(request: NextRequest) {
  try {
    // TODO: Add authentication middleware to verify admin access
    // const token = request.headers.get('authorization')?.replace('Bearer ', '')
    // if (!token) {
    //   return NextResponse.json(
    //     { success: false, error: { message: 'Authentication required' } },
    //     { status: 401 }
    //   )
    // }

    // TODO: Replace with actual database queries
    // Example database queries you would implement:
    // const totalUsers = await db.user.count()
    // const activeUsers = await db.user.count({ where: { lastLoginAt: { gte: thirtyDaysAgo } } })
    // const totalCourses = await db.course.count()
    // const publishedCourses = await db.course.count({ where: { isPublished: true } })
    // etc.

    console.log("[v0] Dashboard API: Returning mock dashboard stats")

    return NextResponse.json({
      success: true,
      data: mockDashboardStats,
    })
  } catch (error) {
    console.error("[v0] Dashboard API Error:", error)

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch dashboard statistics",
          code: "DASHBOARD_ERROR",
        },
      },
      { status: 500 },
    )
  }
}
