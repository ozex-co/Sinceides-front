"use client"

import { useState, useEffect } from "react"
import { ApiClient } from "@/lib/api"
import type { Enrollment } from "@/types/advanced"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { Search, UserPlus, AlertCircle } from "lucide-react"
import { EnrollmentDialog } from "./enrollment-dialog"
import { format } from "date-fns"

export function EnrollmentTable() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [dialogOpen, setDialogOpen] = useState(false)

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  const loadEnrollments = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.getEnrollments()

      if (response.success && response.data) {
        setEnrollments(response.data)
      } else {
        throw new Error(response.error || "Failed to load enrollments")
      }
    } catch (error) {
      console.error("Failed to load enrollments:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to load enrollments"
      setError(errorMessage)

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEnrollments()
  }, [])

  const handleCreateEnrollment = () => {
    setDialogOpen(true)
  }

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const matchesSearch =
      !searchTerm ||
      enrollment.user?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.course?.title.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "ALL" || enrollment.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: Enrollment["status"]) => {
    switch (status) {
      case "ACTIVE":
        return <Badge variant="default">Active</Badge>
      case "COMPLETED":
        return <Badge variant="secondary">Completed</Badge>
      case "DROPPED":
        return <Badge variant="destructive">Dropped</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return "bg-green-500"
    if (progress >= 50) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Enrollments</CardTitle>
              <CardDescription>Manage student course enrollments and track progress</CardDescription>
            </div>
            <Button onClick={handleCreateEnrollment}>
              <UserPlus className="mr-2 h-4 w-4" />
              Enroll Student
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search enrollments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="DROPPED">Dropped</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Instructor</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Enrolled</TableHead>
                  <TableHead>Completed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading enrollments...
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="flex flex-col items-center space-y-2">
                        <AlertCircle className="h-8 w-8 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Failed to load enrollments</p>
                        <p className="text-xs text-muted-foreground">{error}</p>
                        <Button variant="outline" size="sm" onClick={loadEnrollments}>
                          Try Again
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredEnrollments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      {enrollments.length === 0 ? "No enrollments found" : "No enrollments match your search"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEnrollments.map((enrollment) => (
                    <TableRow key={enrollment.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{enrollment.user?.name || "Unknown User"}</div>
                          <div className="text-sm text-muted-foreground">{enrollment.user?.email || "No email"}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{enrollment.course?.title || "Unknown Course"}</div>
                      </TableCell>
                      <TableCell>{enrollment.course?.instructor?.name || "Unknown Instructor"}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span>{enrollment.progress || 0}%</span>
                          </div>
                          <Progress value={enrollment.progress || 0} className="h-2" />
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(enrollment.status)}</TableCell>
                      <TableCell>
                        {enrollment.enrolledAt ? format(new Date(enrollment.enrolledAt), "MMM dd, yyyy") : "-"}
                      </TableCell>
                      <TableCell>
                        {enrollment.completedAt ? format(new Date(enrollment.completedAt), "MMM dd, yyyy") : "-"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <EnrollmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          loadEnrollments()
          setDialogOpen(false)
        }}
      />
    </div>
  )
}
