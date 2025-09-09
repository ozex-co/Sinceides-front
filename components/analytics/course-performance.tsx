"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ApiClient } from "@/lib/api"
import type { CourseAnalytics } from "@/types/analytics"
import { TrendingUp, TrendingDown, Minus, AlertCircle } from "lucide-react"

export function CoursePerformance() {
  const [courses, setCourses] = useState<CourseAnalytics[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        const apiClient = ApiClient.getInstance()
        const response = await apiClient.getCourseAnalytics()

        if (response.success && response.data) {
          setCourses(response.data)
        } else {
          throw new Error("Failed to load course analytics data")
        }
      } catch (error) {
        console.error("Failed to load course performance data:", error)
        setError("Course analytics API endpoint not yet implemented")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const getCompletionRateColor = (rate: number) => {
    if (rate >= 75) return "text-green-600"
    if (rate >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getCompletionRateIcon = (rate: number) => {
    if (rate >= 75) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (rate >= 60) return <Minus className="h-4 w-4 text-yellow-600" />
    return <TrendingDown className="h-4 w-4 text-red-600" />
  }

  if (loading) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Course Performance</CardTitle>
          <CardDescription>Loading performance data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading...</div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Course Performance</CardTitle>
          <CardDescription>Enrollment and completion metrics by course</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Course performance data unavailable</p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!courses || courses.length === 0) {
    return (
      <Card className="col-span-3">
        <CardHeader>
          <CardTitle>Course Performance</CardTitle>
          <CardDescription>Enrollment and completion metrics by course</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No course performance data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Course Performance</CardTitle>
        <CardDescription>Enrollment and completion metrics by course</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Enrollments</TableHead>
                <TableHead>Completion Rate</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>At Risk</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.courseId}>
                  <TableCell>
                    <div className="font-medium">{course.courseName}</div>
                    <div className="text-sm text-muted-foreground">
                      {course.completions}/{course.enrollments} completed
                    </div>
                  </TableCell>
                  <TableCell>{course.enrollments.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getCompletionRateIcon(course.completionRate)}
                      <span className={getCompletionRateColor(course.completionRate)}>
                        {course.completionRate.toFixed(1)}%
                      </span>
                    </div>
                    <Progress value={course.completionRate} className="mt-1 h-2" />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <span>{course.averageRating.toFixed(1)}</span>
                      <span className="text-yellow-500">★</span>
                    </div>
                  </TableCell>
                  <TableCell>${course.revenue.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant={course.atRiskStudents > 50 ? "destructive" : "secondary"}>
                      {course.atRiskStudents}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
