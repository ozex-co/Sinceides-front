"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ApiClient } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { MoreHorizontal, Search, Plus, Edit, UserCog, Users } from "lucide-react"
import { format } from "date-fns"
import { InstructorAssignmentDialog } from "@/components/hr/instructor-assignment-dialog"

interface InstructorAssignment {
  id: string
  instructorId: string
  instructorName: string
  instructorEmail: string
  hrId: string
  hrName: string
  assignedAt: string
  status: "active" | "inactive"
  courses: number
  students: number
}

export default function HRPage() {
  const [assignments, setAssignments] = useState<InstructorAssignment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedAssignment, setSelectedAssignment] = useState<InstructorAssignment | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  useEffect(() => {
    loadInstructorAssignments()
  }, [])

  const loadInstructorAssignments = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getInstructors()
      if (response.success && response.data.instructors) {
        setAssignments(response.data.instructors)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load instructor assignments",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAssignInstructor = () => {
    setSelectedAssignment(null)
    setDialogOpen(true)
  }

  const handleEditAssignment = (assignment: InstructorAssignment) => {
    setSelectedAssignment(assignment)
    setDialogOpen(true)
  }

  const filteredAssignments = assignments.filter(
    (assignment) =>
      !searchTerm ||
      assignment.instructorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.instructorEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assignment.hrName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusBadge = (status: string) => {
    return status === "active" ? <Badge variant="default">Active</Badge> : <Badge variant="secondary">Inactive</Badge>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">HR Management</h1>
        <p className="text-muted-foreground">Manage instructor assignments and HR operations</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Instructors</CardTitle>
            <UserCog className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Assignments</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignments.filter((a) => a.status === "active").length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignments.reduce((sum, a) => sum + a.students, 0)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <UserCog className="h-5 w-5" />
                Instructor Assignments ({filteredAssignments.length})
              </CardTitle>
              <CardDescription>Manage instructor assignments and responsibilities</CardDescription>
            </div>
            <Button onClick={handleAssignInstructor}>
              <Plus className="mr-2 h-4 w-4" />
              Assign Instructor
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search assignments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Instructor</TableHead>
                  <TableHead>Assigned By</TableHead>
                  <TableHead>Courses</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned Date</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading assignments...
                    </TableCell>
                  </TableRow>
                ) : filteredAssignments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No assignments found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAssignments.map((assignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{assignment.instructorName}</div>
                          <div className="text-sm text-muted-foreground">{assignment.instructorEmail}</div>
                        </div>
                      </TableCell>
                      <TableCell>{assignment.hrName}</TableCell>
                      <TableCell>{assignment.courses}</TableCell>
                      <TableCell>{assignment.students}</TableCell>
                      <TableCell>{getStatusBadge(assignment.status)}</TableCell>
                      <TableCell>{format(new Date(assignment.assignedAt), "MMM dd, yyyy")}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditAssignment(assignment)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Assignment
                            </DropdownMenuItem>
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

      <InstructorAssignmentDialog
        assignment={selectedAssignment}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          loadInstructorAssignments()
          setDialogOpen(false)
        }}
      />
    </div>
  )
}
