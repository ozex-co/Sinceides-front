"use client"

import { useState, useEffect } from "react"
import { ApiClient } from "@/lib/api"
import type { Lesson } from "@/types/course"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { MoreHorizontal, Search, Plus, Edit, Trash2, RotateCcw } from "lucide-react"
import { LessonDialog } from "./lesson-dialog"
import { format } from "date-fns"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface LessonTableProps {
  courseId: string
}

export function LessonTable({ courseId }: LessonTableProps) {
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [lessonToDelete, setLessonToDelete] = useState<string | null>(null)

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  const loadLessons = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getLessons(courseId, 100)

      if (response.success && response.data.lessons) {
        setLessons(response.data.lessons.sort((a, b) => a.order - b.order))
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load lessons",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLessons()
  }, [courseId])

  const handleLessonAction = async (action: string, lessonId: string) => {
    try {
      let response
      switch (action) {
        case "delete":
          response = await apiClient.deleteLesson(courseId, lessonId)
          break
        case "restore":
          response = await apiClient.restoreLesson(courseId, lessonId)
          break
        case "permanent":
          response = await apiClient.permanentDeleteLesson(courseId, lessonId)
          break
        default:
          return
      }

      if (response.success) {
        toast({
          title: "Success",
          description: response.data.message,
        })
        loadLessons()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${action} lesson`,
        variant: "destructive",
      })
    }
  }

  const handleEditLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson)
    setDialogOpen(true)
  }

  const handleCreateLesson = () => {
    setSelectedLesson(null)
    setDialogOpen(true)
  }

  const handlePermanentDelete = (lessonId: string) => {
    setLessonToDelete(lessonId)
    setDeleteConfirmOpen(true)
  }

  const confirmPermanentDelete = async () => {
    if (lessonToDelete) {
      await handleLessonAction("permanent", lessonToDelete)
      setDeleteConfirmOpen(false)
      setLessonToDelete(null)
    }
  }

  const filteredLessons = lessons.filter(
    (lesson) =>
      !searchTerm ||
      lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lesson.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusBadge = (lesson: Lesson) => {
    if (lesson.deletedAt) {
      return <Badge variant="destructive">Deleted</Badge>
    }
    if (lesson.isPublished) {
      return <Badge variant="default">Published</Badge>
    }
    return <Badge variant="secondary">Draft</Badge>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Lesson Management</CardTitle>
              <CardDescription>Manage lessons for this course</CardDescription>
            </div>
            <Button onClick={handleCreateLesson}>
              <Plus className="mr-2 h-4 w-4" />
              Add Lesson
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search lessons..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Loading lessons...
                    </TableCell>
                  </TableRow>
                ) : filteredLessons.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      No lessons found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLessons.map((lesson) => (
                    <TableRow key={lesson.id}>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm">{lesson.order}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{lesson.title}</div>
                          <div className="text-sm text-muted-foreground truncate max-w-xs">{lesson.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>{lesson.duration ? `${lesson.duration} min` : "N/A"}</TableCell>
                      <TableCell>{getStatusBadge(lesson)}</TableCell>
                      <TableCell>{format(new Date(lesson.createdAt), "MMM dd, yyyy")}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {!lesson.deletedAt && (
                              <>
                                <DropdownMenuItem onClick={() => handleEditLesson(lesson)}>
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                  onClick={() => handleLessonAction("delete", lesson.id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </>
                            )}

                            {lesson.deletedAt && (
                              <>
                                <DropdownMenuItem onClick={() => handleLessonAction("restore", lesson.id)}>
                                  <RotateCcw className="mr-2 h-4 w-4" />
                                  Restore
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handlePermanentDelete(lesson.id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete Permanently
                                </DropdownMenuItem>
                              </>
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

      <LessonDialog
        courseId={courseId}
        lesson={selectedLesson}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          loadLessons()
          setDialogOpen(false)
        }}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the lesson and remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmPermanentDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
