"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api"
import { useCategories } from "@/lib/hooks/use-api"
import type { Course } from "@/lib/api-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useNotifications } from "@/contexts/notification-context"
import { Loader2 } from "lucide-react"

interface CourseDialogProps {
  course?: Course | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

interface CourseFormData {
  title: string
  description: string
  thumbnailUrl?: string
  instructorId: string
  categoryId: string
  language: string
  level: Course["level"]
  tags: string[]
}

export function CourseDialog({ course, open, onOpenChange, onSuccess }: CourseDialogProps) {
  const [formData, setFormData] = useState<CourseFormData>({
    title: "",
    description: "",
    thumbnailUrl: "",
    instructorId: "",
    categoryId: "",
    language: "English",
    level: "BEGINNER",
    tags: [],
  })
  const [loading, setLoading] = useState(false)
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false)
  const [tagsInput, setTagsInput] = useState("")

  const { addSuccessNotification, addErrorNotification } = useNotifications()
  const { data: categoriesResponse } = useCategories()

  const categories = categoriesResponse?.success ? categoriesResponse.data : []
  const isEditing = !!course

  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title,
        description: course.description,
        thumbnailUrl: course.thumbnailUrl,
        instructorId: course.instructorId,
        categoryId: course.categoryId,
        language: course.language,
        level: course.level,
        tags: course.tags || [],
      })
      setTagsInput((course.tags || []).join(", "))
    } else {
      setFormData({
        title: "",
        description: "",
        thumbnailUrl: "",
        instructorId: "",
        categoryId: "",
        language: "English",
        level: "BEGINNER",
        tags: [],
      })
      setTagsInput("")
    }
  }, [course])

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setUploadingThumbnail(true)
      const response = await apiClient.uploadFile(file, "course-thumbnails")
      if (response.success) {
        setFormData((prev) => ({ ...prev, thumbnailUrl: response.data.url }))
        addSuccessNotification("Thumbnail uploaded successfully")
      }
    } catch (error) {
      addErrorNotification(error instanceof Error ? error : new Error("Failed to upload thumbnail"))
    } finally {
      setUploadingThumbnail(false)
    }
  }

  const handleTagsChange = (value: string) => {
    setTagsInput(value)
    const tags = value
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0)
    setFormData((prev) => ({ ...prev, tags }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let response
      if (isEditing) {
        response = await apiClient.updateCourse(course.id, formData)
        if (response.success) {
          addSuccessNotification(`Course "${formData.title}" updated successfully`)
          onSuccess()
        }
      } else {
        response = await apiClient.createCourse({
          ...formData,
          totalLessons: 0,
          studentIds: [],
          firstPublishDate: new Date().toISOString(),
        })
        if (response.success) {
          addSuccessNotification(`Course "${formData.title}" created successfully`)
          onSuccess()
        }
      }
    } catch (error) {
      addErrorNotification(
        error instanceof Error ? error : new Error(`Failed to ${isEditing ? "update" : "create"} course`),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Course" : "Create Course"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update course information and settings" : "Add a new course to the platform"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Course Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Enter course title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">Level</Label>
              <Select
                value={formData.level}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, level: value as Course["level"] }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BEGINNER">Beginner</SelectItem>
                  <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                  <SelectItem value="ADVANCED">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="categoryId">Category</Label>
              <Select
                value={formData.categoryId}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, categoryId: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select
                value={formData.language}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, language: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Spanish">Spanish</SelectItem>
                  <SelectItem value="French">French</SelectItem>
                  <SelectItem value="German">German</SelectItem>
                  <SelectItem value="Arabic">Arabic</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Course Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Detailed course description"
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              value={tagsInput}
              onChange={(e) => handleTagsChange(e.target.value)}
              placeholder="React, JavaScript, Web Development"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="thumbnail">Course Thumbnail</Label>
            <div className="flex items-center space-x-4">
              <Input
                id="thumbnail"
                type="file"
                accept="image/*"
                onChange={handleThumbnailUpload}
                disabled={uploadingThumbnail}
                className="flex-1"
              />
              {uploadingThumbnail && (
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Uploading...</span>
                </div>
              )}
            </div>
            {formData.thumbnailUrl && (
              <div className="mt-2">
                <img
                  src={formData.thumbnailUrl || "/placeholder.svg"}
                  alt="Course thumbnail"
                  className="w-32 h-20 object-cover rounded-md border"
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : isEditing ? (
                "Update Course"
              ) : (
                "Create Course"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
