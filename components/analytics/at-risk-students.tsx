"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { ApiClient } from "@/lib/api"
import type { AtRiskStudent } from "@/types/analytics"
import { AlertTriangle, Mail, MessageCircle } from "lucide-react"
import { format } from "date-fns"

export function AtRiskStudents() {
  const [students, setStudents] = useState<AtRiskStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<string>("all")

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        const apiClient = ApiClient.getInstance()

        if (selectedCourse === "all") {
          // For "all courses", we'd need a different endpoint or aggregate data
          setError("At-risk students API requires specific course selection")
          setStudents([])
        } else {
          const response = await apiClient.getAtRiskStudents(selectedCourse, 0.4)

          if (response.success && response.data) {
            setStudents(response.data)
          } else {
            throw new Error("Failed to load at-risk students data")
          }
        }
      } catch (error) {
        console.error("Failed to load at-risk students:", error)
        setError("At-risk students API endpoint not yet implemented")
        setStudents([])
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [selectedCourse])

  const getRiskBadge = (score: number) => {
    if (score >= 0.8) return <Badge variant="destructive">High Risk</Badge>
    if (score >= 0.6) return <Badge variant="secondary">Medium Risk</Badge>
    return <Badge variant="outline">Low Risk</Badge>
  }

  const getRiskColor = (score: number) => {
    if (score >= 0.8) return "text-red-600"
    if (score >= 0.6) return "text-yellow-600"
    return "text-green-600"
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>At-Risk Students</CardTitle>
          <CardDescription>Loading at-risk student data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <span>At-Risk Students</span>
            </CardTitle>
            <CardDescription>Students who may need additional support</CardDescription>
          </div>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              <SelectItem value="course-1">React Fundamentals</SelectItem>
              <SelectItem value="course-2">Advanced TypeScript</SelectItem>
              <SelectItem value="course-3">Node.js Backend</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Risk Level</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Last Activity</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {error ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="text-center">
                      <AlertTriangle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">At-risk students data unavailable</p>
                      <p className="text-xs text-muted-foreground mt-1">{error}</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : students.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    {selectedCourse === "all"
                      ? "Please select a specific course to view at-risk students"
                      : "No at-risk students found for this course"}
                  </TableCell>
                </TableRow>
              ) : (
                students.map((student) => (
                  <TableRow key={`${student.userId}-${student.courseId}`}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{student.userName}</div>
                        <div className="text-sm text-muted-foreground">{student.userEmail}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{student.courseName}</div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {getRiskBadge(student.riskScore)}
                        <div className={`text-sm ${getRiskColor(student.riskScore)}`}>
                          {Math.round(student.riskScore * 100)}% risk
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="text-sm">{student.progressPercentage}% complete</div>
                        <Progress value={student.progressPercentage} className="h-2" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{format(new Date(student.lastActivity), "MMM dd, yyyy")}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Mail className="h-4 w-4 mr-1" />
                          Email
                        </Button>
                        <Button size="sm" variant="outline">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
