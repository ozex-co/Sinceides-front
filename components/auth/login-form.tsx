"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/contexts/auth-context"
import { useNotifications } from "@/contexts/notification-context"
import { Loader2, AlertCircle, Wifi, Server, Shield, Settings } from "lucide-react"

export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [errorType, setErrorType] = useState<string>("")
  const { login, isLoading } = useAuth()
  const { addErrorNotification, addSuccessNotification } = useNotifications()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setErrorType("")

    if (!email || !password) {
      const validationError = "Please enter both email and password"
      setError(validationError)
      setErrorType("validation")
      addErrorNotification("VALIDATION_ERROR: " + validationError, "Login Form")
      return
    }

    if (!email.includes("@")) {
      const validationError = "Please enter a valid email address"
      setError(validationError)
      setErrorType("validation")
      addErrorNotification("VALIDATION_ERROR: " + validationError, "Login Form")
      return
    }

    try {
      console.log("[v0] LoginForm: Starting login attempt")
      await login({ email, password })

      console.log("[v0] LoginForm: Login successful")
      addSuccessNotification("Welcome back to Sinceides Admin Dashboard", `Logged in as ${email}`)

      console.log("[v0] LoginForm: Navigating to dashboard...")
      setTimeout(() => {
        router.replace("/dashboard")
        console.log("[v0] LoginForm: Navigation completed")
      }, 100)
    } catch (err) {
      console.error("[v0] LoginForm: Login failed", err)

      const errorMessage = err instanceof Error ? err.message : String(err)

      // Extract error type from the error message
      let displayError = "Login failed. Please try again."
      let type = "unknown"

      if (errorMessage.includes("CONFIGURATION_ERROR")) {
        displayError = "System configuration error. Please contact administrator."
        type = "configuration"
      } else if (errorMessage.includes("BACKEND_CONNECTION_ERROR")) {
        displayError = "Cannot connect to server. Please check your connection or contact support."
        type = "connection"
      } else if (errorMessage.includes("WRONG_ENDPOINT_ERROR")) {
        displayError = "Server configuration error. Please contact administrator."
        type = "configuration"
      } else if (errorMessage.includes("NETWORK_ERROR")) {
        displayError = "Network connection failed. Please check your internet connection."
        type = "network"
      } else if (errorMessage.includes("AUTHENTICATION_ERROR")) {
        displayError = "Invalid email or password. Please check your credentials."
        type = "authentication"
      } else if (errorMessage.includes("AUTHORIZATION_ERROR")) {
        displayError = "Account is blocked or access denied. Please contact administrator."
        type = "authorization"
      } else if (errorMessage.includes("SERVER_ERROR")) {
        displayError = "Server error occurred. Please try again later."
        type = "server"
      } else if (errorMessage.includes("JSON_PARSE_ERROR")) {
        displayError = "Server response error. Please try again or contact support."
        type = "server"
      }

      setError(displayError)
      setErrorType(type)

      // Use the enhanced error notification system
      addErrorNotification(err instanceof Error ? err : new Error(errorMessage), "Login")
    }
  }

  const getErrorIcon = () => {
    switch (errorType) {
      case "network":
      case "connection":
        return <Wifi className="h-4 w-4" />
      case "server":
        return <Server className="h-4 w-4" />
      case "authentication":
      case "authorization":
        return <Shield className="h-4 w-4" />
      case "configuration":
        return <Settings className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-card-foreground">Sinceides Admin</CardTitle>
          <CardDescription>Sign in to access the management dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <div className="flex items-center gap-2">
                  {getErrorIcon()}
                  <AlertDescription>{error}</AlertDescription>
                </div>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sinceides.com"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                disabled={isLoading}
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            {(errorType === "configuration" || errorType === "connection") && (
              <div className="text-sm text-muted-foreground text-center mt-4">
                <p>If this issue persists, please ensure:</p>
                <ul className="text-xs mt-2 space-y-1">
                  <li>• Backend server is running and accessible</li>
                  <li>• NEXT_PUBLIC_API_URL is correctly configured</li>
                  <li>• Network connection is stable</li>
                </ul>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
