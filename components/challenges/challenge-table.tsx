"use client"

import { useState, useEffect } from "react"
import { ApiClient } from "@/lib/api"
import type { Challenge } from "@/types/advanced"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { MoreHorizontal, Search, Plus, Edit, Trophy, Users } from "lucide-react"
import { ChallengeDialog } from "./challenge-dialog"
import { format } from "date-fns"

export function ChallengeTable() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("ALL")
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const { toast } = useToast()
  const apiClient = ApiClient.getInstance()

  const loadChallenges = async () => {
    try {
      setLoading(true)
      const response = await apiClient.getChallenges(typeFilter === "ALL" ? undefined : typeFilter, 100)

      if (response.success && response.data) {
        setChallenges(response.data.data || [])
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load challenges",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadChallenges()
  }, [typeFilter])

  const handleCreateChallenge = () => {
    setSelectedChallenge(null)
    setDialogOpen(true)
  }

  const handleEditChallenge = (challenge: Challenge) => {
    setSelectedChallenge(challenge)
    setDialogOpen(true)
  }

  const filteredChallenges = challenges.filter((challenge) => {
    const matchesSearch =
      !searchTerm ||
      challenge.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      challenge.description.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesSearch
  })

  const getTypeBadgeVariant = (type: Challenge["type"]) => {
    switch (type) {
      case "QUIZ":
        return "default"
      case "CODING":
        return "secondary"
      case "PROJECT":
        return "outline"
      default:
        return "secondary"
    }
  }

  const getDifficultyBadgeVariant = (difficulty: Challenge["difficulty"]) => {
    switch (difficulty) {
      case "EASY":
        return "default"
      case "MEDIUM":
        return "secondary"
      case "HARD":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getStatusBadge = (challenge: Challenge) => {
    const now = new Date()
    const startDate = new Date(challenge.startDate)
    const endDate = new Date(challenge.endDate)

    if (now < startDate) {
      return <Badge variant="outline">Upcoming</Badge>
    }
    if (now > endDate) {
      return <Badge variant="secondary">Ended</Badge>
    }
    return <Badge variant="default">Active</Badge>
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Challenges</CardTitle>
              <CardDescription>Manage gamified learning challenges and competitions</CardDescription>
            </div>
            <Button onClick={handleCreateChallenge}>
              <Plus className="mr-2 h-4 w-4" />
              Create Challenge
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search challenges..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Types</SelectItem>
                <SelectItem value="QUIZ">Quiz</SelectItem>
                <SelectItem value="CODING">Coding</SelectItem>
                <SelectItem value="PROJECT">Project</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Challenge</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>Participants</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead className="w-[70px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      Loading challenges...
                    </TableCell>
                  </TableRow>
                ) : filteredChallenges.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No challenges found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredChallenges.map((challenge) => (
                    <TableRow key={challenge.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{challenge.title}</div>
                          <div className="text-sm text-muted-foreground truncate max-w-xs">{challenge.description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getTypeBadgeVariant(challenge.type)}>{challenge.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getDifficultyBadgeVariant(challenge.difficulty)}>{challenge.difficulty}</Badge>
                      </TableCell>
                      <TableCell>{challenge.points}</TableCell>
                      <TableCell>{challenge.participantsCount || 0}</TableCell>
                      <TableCell>{getStatusBadge(challenge)}</TableCell>
                      <TableCell>{format(new Date(challenge.endDate), "MMM dd, yyyy")}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditChallenge(challenge)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Trophy className="mr-2 h-4 w-4" />
                              View Leaderboard
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Users className="mr-2 h-4 w-4" />
                              View Participants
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

      <ChallengeDialog
        challenge={selectedChallenge}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={() => {
          loadChallenges()
          setDialogOpen(false)
        }}
      />
    </div>
  )
}
