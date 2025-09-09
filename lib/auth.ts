export interface User {
  id: string
  name: string
  email: string
  role: "ADMIN" | "INSTRUCTOR" | "HR" | "SUPPORT" | "STUDENT"
  isBlocked: boolean
  createdAt: string
  updatedAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  data: {
    user: User
    accessToken: string
    refreshToken: string
  }
}

// API base URL - update this to match your backend
const API_BASE_URL = (() => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL

  if (!envUrl) {
    return "https://api.sinceides.ozex.site/api"
  }

  let cleanUrl = envUrl.trim()
  if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
    cleanUrl = `https://${cleanUrl}`
  }
  cleanUrl = cleanUrl.replace(/\/$/, "")
  return cleanUrl.endsWith("/api") ? cleanUrl : `${cleanUrl}/api`
})()

export class AuthService {
  private static instance: AuthService
  private isInitialized = false

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: "GET",
        headers: { Accept: "application/json" },
      })

      const contentType = response.headers.get("content-type")
      if (contentType?.includes("text/html")) {
        return false
      }

      return response.ok && contentType?.includes("application/json")
    } catch (error) {
      return false
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(credentials),
      })

      const contentType = response.headers.get("content-type")

      if (!contentType?.includes("application/json")) {
        const responseText = await response.text()
        if (responseText.startsWith("<!DOCTYPE") || responseText.includes("<html>")) {
          throw new Error(
            "WRONG_ENDPOINT_ERROR: The API URL is pointing to a frontend application, not the backend API server.",
          )
        }
        throw new Error("INVALID_RESPONSE_ERROR: Expected JSON response from server.")
      }

      const result = await response.json()

      if (!response.ok) {
        let errorMessage = "Login failed"
        if (result?.error?.message) {
          errorMessage = result.error.message
        } else if (response.status === 401) {
          errorMessage = "Invalid email or password"
        } else if (response.status === 403) {
          errorMessage = "Account is blocked or access denied"
        }
        throw new Error(errorMessage)
      }

      if (!result.success || !result.data?.user || !result.data?.accessToken || !result.data?.refreshToken) {
        throw new Error("INVALID_RESPONSE_STRUCTURE: Backend returned unexpected response format")
      }

      return result
    } catch (error) {
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "NETWORK_ERROR: Unable to connect to the backend server. Please check your network connection and API URL.",
        )
      }
      throw error
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      })

      if (!response.ok) {
        throw new Error("Token refresh failed")
      }

      return await response.json()
    } catch (error) {
      throw error
    }
  }

  async logout(refreshToken: string): Promise<void> {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      })
    } catch (error) {
      // Ignore logout errors
    }
  }

  getStoredAuth(): { token: string | null; refreshToken: string | null; user: User | null } {
    if (typeof window === "undefined") {
      return { token: null, refreshToken: null, user: null }
    }

    const token = localStorage.getItem("accessToken")
    const refreshToken = localStorage.getItem("refreshToken")
    const userStr = localStorage.getItem("user")
    const user = userStr ? JSON.parse(userStr) : null

    return { token, refreshToken, user }
  }

  storeAuth(token: string, refreshToken: string, user: User): void {
    if (typeof window === "undefined") return

    localStorage.setItem("accessToken", token)
    localStorage.setItem("refreshToken", refreshToken)
    localStorage.setItem("user", JSON.stringify(user))

    // Set cookie with 15 minutes expiration (same as JWT token)
    const expires = new Date(Date.now() + 15 * 60 * 1000).toUTCString()
    document.cookie = `auth-token=${token}; expires=${expires}; path=/; secure; samesite=strict`
  }

  clearAuth(): void {
    if (typeof window === "undefined") return

    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    localStorage.removeItem("user")

    document.cookie = "auth-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"
  }
}
