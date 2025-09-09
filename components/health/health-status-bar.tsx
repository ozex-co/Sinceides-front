"use client"

import { useState, useEffect, useRef } from "react"
import { AlertCircle, CheckCircle, Wifi, WifiOff } from "lucide-react"
import { cn } from "@/lib/utils"

interface HealthStatus {
  status: "healthy" | "unhealthy" | "checking" | "error"
  message?: string
  timestamp?: string
}

export function HealthStatusBar() {
  const [healthStatus, setHealthStatus] = useState<HealthStatus>({ status: "checking" })
  const [isVisible, setIsVisible] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)

  const checkHealth = async () => {
    try {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      abortControllerRef.current = new AbortController()
      const timeoutId = setTimeout(() => {
        if (abortControllerRef.current) {
          abortControllerRef.current.abort()
        }
      }, 15000)

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://api.sinceides.ozex.site/api"
      const response = await fetch(`${apiUrl}/health`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        signal: abortControllerRef.current.signal,
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        const contentType = response.headers.get("content-type")
        if (contentType && contentType.includes("application/json")) {
          const data = await response.json()
          setHealthStatus({
            status: "healthy",
            message: data.message || "Backend connected",
            timestamp: new Date().toLocaleTimeString(),
          })
        } else {
          const text = await response.text()
          setHealthStatus({
            status: "unhealthy",
            message: "Backend returned non-JSON response (possibly wrong endpoint)",
            timestamp: new Date().toLocaleTimeString(),
          })
        }
      } else {
        const contentType = response.headers.get("content-type")
        let errorMessage = `Server error: ${response.status}`

        if (contentType && contentType.includes("application/json")) {
          try {
            const errorData = await response.json()
            errorMessage = errorData.message || errorMessage
          } catch {}
        }

        setHealthStatus({
          status: "unhealthy",
          message: errorMessage,
          timestamp: new Date().toLocaleTimeString(),
        })
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setHealthStatus({
          status: "error",
          message: "Health check timed out (15s)",
          timestamp: new Date().toLocaleTimeString(),
        })
        return
      }

      console.error("[v0] Health check failed:", error)
      let errorMessage = "Connection failed"

      if (error instanceof TypeError && error.message.includes("fetch")) {
        errorMessage = "Cannot reach backend server - check API URL"
      } else if (error instanceof DOMException && error.name === "TimeoutError") {
        errorMessage = "Backend request timed out"
      } else if (error instanceof SyntaxError && error.message.includes("JSON")) {
        errorMessage = "Backend returned invalid response format"
      } else if (error instanceof Error) {
        errorMessage = error.message
      }

      setHealthStatus({
        status: "error",
        message: errorMessage,
        timestamp: new Date().toLocaleTimeString(),
      })
    }
  }

  useEffect(() => {
    const initTimer = setTimeout(() => {
      setIsInitialized(true)
      checkHealth()
    }, 3000)

    return () => clearTimeout(initTimer)
  }, [])

  useEffect(() => {
    if (!isInitialized) return

    const interval = setInterval(checkHealth, 120000) // 2 minutes instead of 1

    return () => {
      clearInterval(interval)
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [isInitialized])

  const getStatusConfig = () => {
    switch (healthStatus.status) {
      case "healthy":
        return {
          bgColor: "bg-green-500",
          textColor: "text-white",
          icon: CheckCircle,
          message: healthStatus.message || "Backend Connected",
        }
      case "unhealthy":
        return {
          bgColor: "bg-yellow-500",
          textColor: "text-white",
          icon: AlertCircle,
          message: healthStatus.message || "Backend Issues Detected",
        }
      case "error":
        return {
          bgColor: "bg-red-500",
          textColor: "text-white",
          icon: WifiOff,
          message: healthStatus.message || "Backend Disconnected",
        }
      case "checking":
      default:
        return {
          bgColor: "bg-blue-500",
          textColor: "text-white",
          icon: Wifi,
          message: "Checking Backend Status...",
        }
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon

  if (!isInitialized) return null

  if (!isVisible) return null

  return (
    <div
      className={cn(
        "fixed top-0 left-0 right-0 z-50 px-4 py-2 text-sm font-medium transition-all duration-300",
        config.bgColor,
        config.textColor,
      )}
    >
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4" />
          <span>{config.message}</span>
          {healthStatus.timestamp && <span className="opacity-75 text-xs">Last checked: {healthStatus.timestamp}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={checkHealth}
            className="text-xs opacity-75 hover:opacity-100 underline"
            disabled={healthStatus.status === "checking"}
          >
            {healthStatus.status === "checking" ? "Checking..." : "Refresh"}
          </button>
          <button onClick={() => setIsVisible(false)} className="text-xs opacity-75 hover:opacity-100 ml-2">
            ×
          </button>
        </div>
      </div>
    </div>
  )
}
