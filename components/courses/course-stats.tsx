"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useCourses } from "@/lib/hooks/use-api"
import { BookOpen, Users, Clock, TrendingUp } from "lucide-react"

interface CourseStats {
  totalCourses: number
  publishedCourses: number
  totalEnrollments: number
  averageRating: number
}

export function CourseStats() {
  const [stats, setStats] = useState<CourseStats>({
    totalCourses: 0,
    publishedCourses: 0,
    totalEnrollments: 0,
    averageRating: 0,
  })
  const [loading, setLoading] = useState(true)

  const { data: coursesResponse, error } = useCourses({ limit: 1000 })

  useEffect(() => {
    if (coursesResponse?.success && coursesResponse.data) {
      const courses = coursesResponse.data.data
      const calculatedStats = {
        totalCourses: courses.length,
        publishedCourses: courses.filter((c) => !c.deletedAt).length,
        totalEnrollments: courses.reduce((sum, course) => sum + (course.studentIds?.length || 0), 0),
        averageRating: 4.6, // This would come from enrollment ratings in real implementation
      }
      setStats(calculatedStats)
      setLoading(false)
    } else if (error) {
      console.error("Failed to load course stats:", error)
      setLoading(false)
    }
  }, [coursesResponse, error])

  const statCards = [
    {
      title: "Total Courses",
      value: stats.totalCourses.toLocaleString(),
      description: "All courses created",
      icon: BookOpen,
      color: "text-chart-1",
    },
    {
      title: "Published Courses",
      value: stats.publishedCourses.toLocaleString(),
      description: "Currently available",
      icon: Users,
      color: "text-chart-2",
    },
    {
      title: "Total Enrollments",
      value: stats.totalEnrollments.toLocaleString(),
      description: "Across all courses",
      icon: Clock,
      color: "text-chart-3",
    },
    {
      title: "Average Rating",
      value: stats.averageRating.toFixed(1),
      description: "Student satisfaction",
      icon: TrendingUp,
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
  )
}
