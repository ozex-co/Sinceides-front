"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Award, Users } from "lucide-react"

export default function ExamsPage() {
  const [exams] = useState([
    {
      id: "1",
      title: "React Fundamentals Final Exam",
      courseTitle: "React Fundamentals",
      duration: 120,
      passingScore: 70,
      attemptsCount: 45,
      isPublished: true,
      createdAt: "2024-01-15T10:00:00Z",
    },
    {
      id: "2",
      title: "TypeScript Advanced Assessment",
      courseTitle: "Advanced TypeScript",
      duration: 90,
      passingScore: 75,
      attemptsCount: 23,
      isPublished: true,
      createdAt: "2024-02-01T14:30:00Z",
    },
  ])

  const [certificates] = useState([
    {
      id: "1",
      code: "CERT-2024-001",
      examTitle: "React Fundamentals Final Exam",
      studentName: "John Smith",
      score: 85,
      issuedAt: "2024-03-15T16:45:00Z",
    },
    {
      id: "2",
      code: "CERT-2024-002",
      examTitle: "TypeScript Advanced Assessment",
      studentName: "Jane Doe",
      score: 92,
      issuedAt: "2024-03-20T11:30:00Z",
    },
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Exams & Certificates</h1>
        <p className="text-muted-foreground">Manage assessments and certificate generation</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Exams</CardTitle>
            <FileText className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{exams.length}</div>
            <p className="text-xs text-muted-foreground">Active assessments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Attempts</CardTitle>
            <Users className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{exams.reduce((sum, exam) => sum + exam.attemptsCount, 0)}</div>
            <p className="text-xs text-muted-foreground">Exam submissions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certificates Issued</CardTitle>
            <Award className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{certificates.length}</div>
            <p className="text-xs text-muted-foreground">Successful completions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pass Rate</CardTitle>
            <FileText className="h-4 w-4 text-chart-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">Average success rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Exams */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Exams</CardTitle>
              <CardDescription>Manage course assessments and evaluations</CardDescription>
            </div>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Exam
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {exams.map((exam) => (
              <div key={exam.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h3 className="font-medium">{exam.title}</h3>
                  <p className="text-sm text-muted-foreground">{exam.courseTitle}</p>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                    <span>{exam.duration} minutes</span>
                    <span>Pass: {exam.passingScore}%</span>
                    <span>{exam.attemptsCount} attempts</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={exam.isPublished ? "default" : "secondary"}>
                    {exam.isPublished ? "Published" : "Draft"}
                  </Badge>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Certificates */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Certificates</CardTitle>
          <CardDescription>Recently issued certificates and achievements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {certificates.map((cert) => (
              <div key={cert.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h3 className="font-medium">{cert.code}</h3>
                  <p className="text-sm text-muted-foreground">{cert.examTitle}</p>
                  <p className="text-sm text-muted-foreground">Issued to: {cert.studentName}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="default">Score: {cert.score}%</Badge>
                  <Button variant="outline" size="sm">
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
