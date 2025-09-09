"use client"

import { useState, useMemo } from "react"
import { apiClient } from "@/lib/api"
import { useCourses, useCategories, useApiMutation } from "@/lib/hooks/use-api"
import type { Course, SearchFilters } from "@/lib/api-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useNotifications } from "@/contexts/notification-context"
import { MoreHorizontal, Search, Plus, Edit, Trash2, RotateCcw, Eye, BookOpen, Download } from "lucide-react"
import { lazy, Suspense } from "react"
import { format } from "date-fns"
import Link from "next/link"
import { mutate } from "swr"

const CourseDialog = lazy(() => import("./course-dialog").then((mod) => ({ default: mod.CourseDialog })))

interface CourseFilters {
  level?: Course["level"] | "ALL"
  status?: "PUBLISHED" | "DRAFT" | "DELETED" | "ALL"
  category?: string | "ALL"
}

export function CourseTable() {
  const [filters, setFilters] = useState<CourseFilters>({ level: "ALL", status: "ALL", category: "ALL" })
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const { addSuccessNotification, addErrorNotification } = useNotifications()
  const mutation = useApiMutation()

  const searchFilters: SearchFilters = useMemo(
    () => ({
      level: filters.level === "ALL" ? undefined : filters.level,
      query: searchTerm.trim() || undefined,
      category: filters.category === "ALL" ? undefined : filters.category,
      limit: 50, // Reduce limit from 100 to 50 for better performance
    }),
    [filters.level, filters.category, searchTerm],
  )

  const { data: coursesResponse, error, isLoading, mutate: refetchCourses } = useCourses(searchFilters)
  const { data: categoriesResponse } = useCategories()

  const courses = useMemo(() => {
    return coursesResponse?.success ? coursesResponse.data.data : []
  }, [coursesResponse])

  const categories = useMemo(() => {
    return categoriesResponse?.success ? categoriesResponse.data : []
  }, [categoriesResponse])

  const handleCourseAction = async (action: string, courseId: string, courseTitle: string) => {
    try {
      let response
      switch (action) {
        case "delete":
          response = await apiClient.deleteCourse(courseId)
          addSuccessNotification(`Course "${courseTitle}" has been deleted`)
          break
        case "restore":
          response = await apiClient.restoreCourse(courseId)
          addSuccessNotification(`Course "${courseTitle}" has been restored`)
          break
        default:
          return
      }

      refetchCourses()
      mutate("courses")
    } catch (error) {
      addErrorNotification(error instanceof Error ? error : new Error(`Failed to ${action} course`))
    }
  }

  const handleEditCourse = (course: Course) => {
    setSelectedCourse(course)
    setDialogOpen(true)
  }

  const handleCreateCourse = () => {
    setSelectedCourse(null)
    setDialogOpen(true)
  }

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesStatus =
        filters.status === "ALL" ||
        (filters.status === "PUBLISHED" && !course.deletedAt) ||
        (filters.status === "DRAFT" && !course.deletedAt) ||
        (filters.status === "DELETED" && course.deletedAt)

      return matchesStatus
    })
  }, [courses, filters.status])

  const getLevelBadgeVariant = useMemo(
    () => (level: Course["level"]) => {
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
    },
    [],
  )

  const getStatusBadge = useMemo(
    () => (course: Course) => {
      if (course.deletedAt) {
        return <Badge variant="destructive">Deleted</Badge>
      }
      return <Badge variant="default">Published</Badge>
    },
    [],
  )

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-destructive">Failed to load courses. Please try again.</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Course Management</CardTitle>
              <CardDescription>Manage courses and their content</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  /* Export functionality */
                }}
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
              <Button onClick={handleCreateCourse}>
                <Plus className="mr-2 h-4 w-4" />
                Add Course
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select
              value={filters.level}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, level: value as any }))}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Levels</SelectItem>
                <SelectItem value="BEGINNER">Beginner</SelectItem>
                <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                <SelectItem value="ADVANCED">Advanced</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.category}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, category: value }))}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.status}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value as any }))}
            >
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="DELETED">Deleted</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Instructor</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Lessons</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      Loading courses...
                    </TableCell>
                  </TableRow>
                ) : filteredCourses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      No courses found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCourses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          {course.thumbnailUrl && (
                            <img
                              src={course.thumbnailUrl || "/placeholder.svg"}
                              alt={course.title}
                              className="w-10 h-10 rounded object-cover"
                              loading="lazy"
                            />
                          )}
                          <div>
                            <div className="font-medium">{course.title}</div>
                            <div className="text-sm text-muted-foreground truncate max-w-xs">{course.description}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{course.instructorId}</TableCell>
                      <TableCell>
                        {categories.find((c) => c.id === course.categoryId)?.name || "Uncategorized"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getLevelBadgeVariant(course.level)}>{course.level}</Badge>
                      </TableCell>
                      <TableCell>{getStatusBadge(course)}</TableCell>
                      <TableCell>{course.totalLessons || 0}</TableCell>
                      <TableCell>{course.studentIds?.length || 0}</TableCell>
                      <TableCell>{format(new Date(course.createdAt), "MMM dd, yyyy")}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/courses/${course.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </Link>
                            </DropdownMenuItem>

                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/courses/${course.id}/lessons`}>
                                <BookOpen className="mr-2 h-4 w-4" />
                                Manage Lessons
                              </Link>
                            </DropdownMenuItem>

                            {!course.deletedAt && (
                              <>
                                <DropdownMenuItem onClick={() => handleEditCourse(course)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={() => handleCourseAction("delete", course.id, course.title)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </>
                            )}

                            {course.deletedAt && (
                              <DropdownMenuItem onClick={() => handleCourseAction("restore", course.id, course.title)}>
                                <RotateCcw className="mr-2 h-4 w-4" />
                                Restore
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {dialogOpen && (
        <Suspense fallback={<div>Loading dialog...</div>}>
          <CourseDialog
            course={selectedCourse}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onSuccess={() => {
              refetchCourses()
              mutate("courses")
              setDialogOpen(false)
            }}
          />
        </Suspense>
      )}
    </div>
  )
}
