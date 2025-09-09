"use client"

import { useState, useEffect } from "react"
import { ApiClient } from "@/lib/api"
import type { Roadmap } from "@/types/advanced"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { MoreHorizontal, Search, Plus, Edit, Eye, Users } from "lucide-react"
import { RoadmapDialog } from "./roadmap-dialog"
import { format } from "date-fns"

export function RoadmapTable() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [difficultyFilter, setDifficultyFilter] = useState<string>("ALL")
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  const loadRoadmaps = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getRoadmaps(100)

      if (response.success && response.data) {
        setRoadmaps(response.data.data || [])
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load learning paths",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRoadmaps()
  }, [])

  const handleCreateRoadmap = () => {
    setSelectedRoadmap(null)
    setDialogOpen(true)
  }

  const handleEditRoadmap = (roadmap: Roadmap) => {
    setSelectedRoadmap(roadmap)
    setDialogOpen(true)
  }

  const filteredRoadmaps = roadmaps.filter((roadmap) => {
    const matchesSearch =
      !searchTerm ||
      roadmap.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      roadmap.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesDifficulty = difficultyFilter === "ALL" || roadmap.difficulty === difficultyFilter

    return matchesSearch && matchesDifficulty
  })

  const getDifficultyBadgeVariant = (difficulty: Roadmap["difficulty"]) => {
    switch (difficulty) {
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
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Learning Paths</CardTitle>
              <CardDescription>Manage structured learning journeys and roadmaps</CardDescription>
            </div>
            <Button onClick={handleCreateRoadmap}>
              <Plus className="mr-2 h-4 w-4" />
              Create Learning Path
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search learning paths..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Levels</SelectItem>
                <SelectItem value="BEGINNER">Beginner</SelectItem>
                <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                <SelectItem value="ADVANCED">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Learning Path</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Courses</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Enrollments</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      Loading learning paths...
                    </TableCell>
                  </TableRow>
                ) : filteredRoadmaps.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No learning paths found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRoadmaps.map((roadmap) => (
                    <TableRow key={roadmap.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{roadmap.title}</div>
                          <div className="text-sm text-muted-foreground truncate max-w-xs">{roadmap.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getDifficultyBadgeVariant(roadmap.difficulty)}>{roadmap.difficulty}</Badge>
                      </TableCell>
                      <TableCell>{roadmap.courses.length}</TableCell>
                      <TableCell>{roadmap.estimatedDuration}h</TableCell>
                      <TableCell>{roadmap.enrollmentsCount || 0}</TableCell>
                      <TableCell>
                        <Badge variant={roadmap.isPublished ? "default" : "secondary"}>
                          {roadmap.isPublished ? "Published" : "Draft"}
                        </Badge>
                      </TableCell>
                      <TableCell>{format(new Date(roadmap.createdAt), "MMM dd, yyyy")}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditRoadmap(roadmap)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditRoadmap(roadmap)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Users className="mr-2 h-4 w-4" />
                              View Enrollments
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

      <RoadmapDialog
        roadmap={selectedRoadmap}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          loadRoadmaps()
          setDialogOpen(false)
        }}
      />
    </div>
  )
}
