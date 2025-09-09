"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, X } from "lucide-react"
import type { User, SearchFilters } from "@/lib/api-types"

interface UserSearchProps {
  onSearch: (filters: SearchFilters) => void
  onClear: () => void
}

export function UserSearch({ onSearch, onClear }: UserSearchProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [role, setRole] = useState<User["role"] | "ALL">("ALL")
  const [country, setCountry] = useState("")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleSearch = () => {
    const filters: SearchFilters = {
      query: searchTerm || undefined,
      role: role === "ALL" ? undefined : role,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    }
    onSearch(filters)
  }

  const handleClear = () => {
    setSearchTerm("")
    setRole("ALL")
    setCountry("")
    setDateFrom("")
    setDateTo("")
    onClear()
  }

  const hasActiveFilters = searchTerm || role !== "ALL" || country || dateFrom || dateTo

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Search Users</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setShowAdvanced(!showAdvanced)}>
            <Filter className="mr-2 h-4 w-4" />
            Advanced
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Basic Search */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <Select value={role} onValueChange={(value) => setRole(value as any)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Roles</SelectItem>
              <SelectItem value="ADMIN">Admin</SelectItem>
              <SelectItem value="INSTRUCTOR">Instructor</SelectItem>
              <SelectItem value="HR">HR</SelectItem>
              <SelectItem value="SUPPORT">Support</SelectItem>
              <SelectItem value="STUDENT">Student</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleSearch}>
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <label className="text-sm font-medium mb-2 block">Date From</label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Date To</label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </div>
        )}

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {searchTerm && (
              <Badge variant="secondary">
                Search: {searchTerm}
                <X className="ml-1 h-3 w-3 cursor-pointer" onClick={() => setSearchTerm("")} />
              </Badge>
            )}
            {role !== "ALL" && (
              <Badge variant="secondary">
                Role: {role}
                <X className="ml-1 h-3 w-3 cursor-pointer" onClick={() => setRole("ALL")} />
              </Badge>
            )}
            {(dateFrom || dateTo) && (
              <Badge variant="secondary">
                Date Range
                <X
                  className="ml-1 h-3 w-3 cursor-pointer"
                  onClick={() => {
                    setDateFrom("")
                    setDateTo("")
                  }}
                />
              </Badge>
            )}
            <Button variant="ghost" size="sm" onClick={handleClear}>
              Clear All
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
