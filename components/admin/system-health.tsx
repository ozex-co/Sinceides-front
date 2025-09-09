"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Activity, Database, HardDrive, Zap, Clock, AlertCircle, RefreshCw } from "lucide-react"
import { ApiClient } from "@/lib/api"
import type { SystemHealth } from "@/types/support"

export function SystemHealthCard() {
  const [health, setHealth] = useState<SystemHealth | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const api = ApiClient.getInstance()

  useEffect(() => {
    loadSystemHealth()
    const interval = setInterval(loadSystemHealth, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const loadSystemHealth = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log("[v0] Attempting to load system health...")

      const response = await api.getSystemHealth()

      console.log("[v0] System health response:", response)

      if (response.success && response.data) {
        setHealth(response.data)
        console.log("[v0] System health loaded successfully")
      } else {
        throw new Error(response.error || "Failed to load system health data")
      }
    } catch (error) {
      console.error("Failed to load system health:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to load system health"
      console.log("[v0] System health error:", errorMessage)
      setError(errorMessage)
      setHealth(null)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "default"
      case "warning":
        return "secondary"
      case "error":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${days}d ${hours}h ${minutes}m`
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Health
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">Loading system health...</div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Health
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <div className="text-center">
              <p className="text-sm font-medium text-destructive">System Health Unavailable</p>
              <p className="text-xs text-muted-foreground mt-1">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={loadSystemHealth}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!health) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Health
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No system health data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Health
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={getStatusColor(health.status)}>{health.status}</Badge>
            <Button variant="ghost" size="sm" onClick={loadSystemHealth}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">Uptime</span>
            </div>
            <p className="text-2xl font-bold">{formatUptime(health.uptime)}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4" />
              <span className="text-sm font-medium">Memory Usage</span>
            </div>
            <div className="space-y-1">
              <Progress value={health.memory.percentage} className="h-2" />
              <p className="text-sm text-muted-foreground">
                {health.memory.used}MB / {health.memory.total}MB ({health.memory.percentage}%)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              <span className="text-sm font-medium">Database</span>
            </div>
            <div className="flex items-center justify-between">
              <Badge variant={health.database.status === "connected" ? "default" : "destructive"}>
                {health.database.status}
              </Badge>
              <span className="text-sm text-muted-foreground">{health.database.responseTime}ms</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="text-sm font-medium">Redis</span>
            </div>
            <div className="flex items-center justify-between">
              <Badge variant={health.redis.status === "connected" ? "default" : "destructive"}>
                {health.redis.status}
              </Badge>
              <span className="text-sm text-muted-foreground">{health.redis.responseTime}ms</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <HardDrive className="h-4 w-4" />
              <span className="text-sm font-medium">Storage</span>
            </div>
            <div className="flex items-center justify-between">
              <Badge variant={health.storage.status === "available" ? "default" : "destructive"}>
                {health.storage.status}
              </Badge>
              <span className="text-sm text-muted-foreground">{health.storage.usage}% used</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
