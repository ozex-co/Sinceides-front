"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Area, AreaChart } from "recharts"
import { ApiClient } from "@/lib/api"
import type { UserActivityData } from "@/types/analytics"
import { AlertCircle } from "lucide-react"

export function ActivityChart() {
  const [data, setData] = useState<UserActivityData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)

        const apiClient = ApiClient.getInstance()
        const response = await apiClient.getUserActivityData(30)

        if (response.success && response.data) {
          setData(response.data)
        } else {
          throw new Error("Failed to load user activity data")
        }
      } catch (error) {
        console.error("Failed to load activity data:", error)
        setError("User activity API endpoint not yet implemented")
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>User Activity Trends</CardTitle>
          <CardDescription>Loading activity data...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-muted-foreground">Loading chart...</div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>User Activity Trends</CardTitle>
          <CardDescription>New users, active users, and course completions over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Activity data unavailable</p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data || data.length === 0) {
    return (
      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>User Activity Trends</CardTitle>
          <CardDescription>New users, active users, and course completions over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No activity data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>User Activity Trends</CardTitle>
        <CardDescription>New users, active users, and course completions over time</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{
            newUsers: {
              label: "New Users",
              color: "hsl(var(--chart-1))",
            },
            activeUsers: {
              label: "Active Users",
              color: "hsl(var(--chart-2))",
            },
            completions: {
              label: "Completions",
              color: "hsl(var(--chart-3))",
            },
          }}
          className="h-[300px]"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area
                type="monotone"
                dataKey="activeUsers"
                stackId="1"
                stroke="var(--color-activeUsers)"
                fill="var(--color-activeUsers)"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="newUsers"
                stackId="2"
                stroke="var(--color-newUsers)"
                fill="var(--color-newUsers)"
                fillOpacity={0.8}
              />
              <Line
                type="monotone"
                dataKey="completions"
                stroke="var(--color-completions)"
                strokeWidth={3}
                dot={{ fill: "var(--color-completions)", strokeWidth: 2, r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
