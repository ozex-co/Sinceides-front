"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ApiClient } from "@/lib/api"
import type { Roadmap } from "@/types/advanced"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface RoadmapDialogProps {
  roadmap?: Roadmap | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function RoadmapDialog({ roadmap, open, onOpenChange, onSuccess }: RoadmapDialogProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    difficulty: "BEGINNER" as Roadmap["difficulty"],
    estimatedDuration: 0,
    isPublished: false,
  })
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  const isEditing = !!roadmap

  useEffect(() => {
    if (roadmap) {
      setFormData({
        title: roadmap.title,
        description: roadmap.description,
        difficulty: roadmap.difficulty,
        estimatedDuration: roadmap.estimatedDuration,
        isPublished: roadmap.isPublished,
      })
    } else {
      setFormData({
        title: "",
        description: "",
        difficulty: "BEGINNER",
        estimatedDuration: 0,
        isPublished: false,
      })
    }
  }, [roadmap])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await apiClient.createRoadmap({
        ...formData,
        courses: [], // Start with empty courses, can be added later
      })

      if (response.success) {
        toast({
          title: "Success",
          description: `Learning path ${isEditing ? "updated" : "created"} successfully`,
        })
        onSuccess()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${isEditing ? "update" : "create"} learning path`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Learning Path" : "Create Learning Path"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update learning path information and settings" : "Create a new structured learning journey"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Enter learning path title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe the learning path objectives and outcomes"
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="difficulty">Difficulty Level</Label>
              <Select
                value={formData.difficulty}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, difficulty: value as any }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BEGINNER">Beginner</SelectItem>
                  <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                  <SelectItem value="ADVANCED">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Estimated Duration (hours)</Label>
              <Input
                id="duration"
                type="number"
                min="0"
                value={formData.estimatedDuration}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, estimatedDuration: Number.parseInt(e.target.value) || 0 }))
                }
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="published"
              checked={formData.isPublished}
              onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isPublished: checked }))}
            />
            <Label htmlFor="published">Publish learning path immediately</Label>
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
                "Update Learning Path"
              ) : (
                "Create Learning Path"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
