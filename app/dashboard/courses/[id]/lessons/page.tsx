"use client"

import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import { ApiClient } from "@/lib/api"
import type { Course } from "@/types/course"
import { LessonTable } from "@/components/lessons/lesson-table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, BookOpen, Clock, Users } from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function CourseLessonsPage() {
  const params = useParams()
  const courseId = params.id as string
  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const response = await apiClient.getCourse(courseId)
        if (response.success && response.data.course) {
          setCourse(response.data.course)
        }
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load course details",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadCourse()
  }, [courseId])

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/dashboard/courses">
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Courses
          </Button>
        </Link>
        <div className="flex-1">
          {loading ? (
            <div>
              <h1 className="text-3xl font-bold text-foreground">Loading...</h1>
              <p className="text-muted-foreground">Loading course details</p>
            </div>
          ) : course ? (
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-3xl font-bold text-foreground">{course.title}</h1>
                <Badge variant={course.isPublished ? "default" : "secondary"}>
                  {course.isPublished ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1">{course.description}</p>
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-bold text-foreground">Course Not Found</h1>
              <p className="text-muted-foreground">Unable to load course details</p>
            </div>
          )}
        </div>
      </div>

      {course && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Category</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{course.category?.name || "Uncategorized"}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Level</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{course.level}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Enrollments</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{course.enrollmentCount || 0}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <LessonTable courseId={courseId} />
    </div>
  )
}
