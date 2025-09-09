"use client"

import { useParams } from "next/navigation"
import { useCourse } from "@/lib/hooks/use-api"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, BookOpen, Users, Star } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"

export default function CourseDetailsPage() {
  const params = useParams()
  const courseId = params.id as string

  const { data: courseResponse, error, isLoading } = useCourse(courseId)
  const course = courseResponse?.success ? courseResponse.data : null

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/courses">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Courses
            </Button>
          </Link>
        </div>
        <div className="text-center py-8">Loading course details...</div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/courses">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Courses
            </Button>
          </Link>
        </div>
        <div className="text-center py-8 text-destructive">Failed to load course details. Please try again.</div>
      </div>
    )
  }

  const getLevelBadgeVariant = (level: string) => {
    switch (level) {
      case "BEGINNER":
        return "default"
      case "INTERMEDIATE":
        return "secondary"
      case "ADVANCED":
        return "outline"
      default:
        return "secondary"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/courses">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Courses
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{course.title}</h1>
            <p className="text-muted-foreground">Course Details & Management</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/dashboard/courses/${courseId}/lessons`}>
            <Button variant="outline">
              <BookOpen className="mr-2 h-4 w-4" />
              Manage Lessons
            </Button>
          </Link>
          <Button>
            <Edit className="mr-2 h-4 w-4" />
            Edit Course
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Course Overview */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {course.thumbnailUrl && (
                <img
                  src={course.thumbnailUrl || "/placeholder.svg"}
                  alt={course.title}
                  className="w-full h-48 object-cover rounded-lg"
                />
              )}
              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground">{course.description}</p>
              </div>
              {course.tags && course.tags.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.map((tag, index) => (
                      <Badge key={index} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Course Stats */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Level</span>
                <Badge variant={getLevelBadgeVariant(course.level)}>{course.level}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Language</span>
                <span>{course.language}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Total Lessons</span>
                <span>{course.totalLessons || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Students</span>
                <span>{course.studentIds?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Created</span>
                <span>{format(new Date(course.createdAt), "MMM dd, yyyy")}</span>
              </div>
              {course.firstPublishDate && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Published</span>
                  <span>{format(new Date(course.firstPublishDate), "MMM dd, yyyy")}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href={`/dashboard/courses/${courseId}/lessons`}>
                <Button variant="outline" className="w-full justify-start bg-transparent">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Manage Lessons
                </Button>
              </Link>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Users className="mr-2 h-4 w-4" />
                View Enrollments
              </Button>
              <Button variant="outline" className="w-full justify-start bg-transparent">
                <Star className="mr-2 h-4 w-4" />
                View Reviews
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
