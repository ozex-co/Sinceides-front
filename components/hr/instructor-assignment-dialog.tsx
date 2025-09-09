"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ApiClient } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface InstructorAssignment {
  id: string
  instructorId: string
  instructorName: string
  instructorEmail: string
  status: "active" | "inactive"
}

interface AssignmentFormData {
  instructorId: string
  status: "active" | "inactive"
}

interface InstructorAssignmentDialogProps {
  assignment?: InstructorAssignment | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function InstructorAssignmentDialog({
  assignment,
  open,
  onOpenChange,
  onSuccess,
}: InstructorAssignmentDialogProps) {
  const [formData, setFormData] = useState<AssignmentFormData>({
    instructorId: "",
    status: "active",
  })
  const [loading, setLoading] = useState(false)
  const [instructors, setInstructors] = useState<any[]>([])
  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  const isEditing = !!assignment

  useEffect(() => {
    if (open) {
      loadInstructors()
    }
  }, [open])

  useEffect(() => {
    if (assignment) {
      setFormData({
        instructorId: assignment.instructorId,
        status: assignment.status,
      })
    } else {
      setFormData({
        instructorId: "",
        status: "active",
      })
    }
  }, [assignment])

  const loadInstructors = async () => {
    try {
      const response = await apiClient.getUsers({ role: "instructor" })
      if (response.success && response.data.users) {
        setInstructors(response.data.users)
      }
    } catch (error) {
      console.error("Failed to load instructors:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await apiClient.assignInstructor(formData)

      if (response.success) {
        toast({
          title: "Success",
          description: `Instructor ${isEditing ? "updated" : "assigned"} successfully`,
        })
        onSuccess()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${isEditing ? "update" : "assign"} instructor`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Assignment" : "Assign Instructor"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update instructor assignment" : "Assign a new instructor to manage courses"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="instructor">Instructor</Label>
            <Select
              value={formData.instructorId}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, instructorId: value }))}
              disabled={isEditing}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select an instructor" />
              </SelectTrigger>
              <SelectContent>
                {instructors.map((instructor) => (
                  <SelectItem key={instructor.id} value={instructor.id}>
                    {instructor.name} ({instructor.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value: "active" | "inactive") => setFormData((prev) => ({ ...prev, status: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.instructorId}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Assigning..."}
                </>
              ) : isEditing ? (
                "Update Assignment"
              ) : (
                "Assign Instructor"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
