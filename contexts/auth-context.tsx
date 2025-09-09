"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect, useCallback } from "react"
import { AuthService, type AuthState, type User, type LoginCredentials } from "@/lib/auth"

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
  refreshAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_USER"; payload: { user: User; token: string } }
  | { type: "CLEAR_AUTH" }
  | { type: "SET_ERROR"; payload: string }

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }
    case "SET_USER":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
      }
    case "CLEAR_AUTH":
      return {
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      }
    default:
      return state
  }
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState)
  const authService = AuthService.getInstance()

  useEffect(() => {
    let isMounted = true
    let authCheckTimeout: NodeJS.Timeout

    const checkStoredAuth = async () => {
      try {
        if (!isMounted) return

        const { token, refreshToken, user } = authService.getStoredAuth()

        if (token && user && refreshToken) {
          try {
            const tokenPayload = JSON.parse(atob(token.split(".")[1]))
            const isExpired = tokenPayload.exp * 1000 < Date.now()

            if (isExpired) {
              try {
                const response = await authService.refreshToken(refreshToken)
                if (response.success && response.data) {
                  const { user: newUser, accessToken, refreshToken: newRefreshToken } = response.data
                  authService.storeAuth(accessToken, newRefreshToken, newUser)
                  if (isMounted) {
                    dispatch({ type: "SET_USER", payload: { user: newUser, token: accessToken } })
                  }
                } else {
                  throw new Error("Refresh failed")
                }
              } catch (refreshError) {
                authService.clearAuth()
                if (isMounted) {
                  dispatch({ type: "CLEAR_AUTH" })
                }
              }
            } else {
              if (isMounted) {
                dispatch({ type: "SET_USER", payload: { user, token } })
              }
            }
          } catch (tokenError) {
            authService.clearAuth()
            if (isMounted) {
              dispatch({ type: "CLEAR_AUTH" })
            }
          }
        } else {
          if (isMounted) {
            dispatch({ type: "SET_LOADING", payload: false })
          }
        }
      } catch (error) {
        if (isMounted) {
          dispatch({ type: "SET_LOADING", payload: false })
        }
      }
    }

    if (typeof window !== "undefined") {
      authCheckTimeout = setTimeout(checkStoredAuth, 100)
    }

    return () => {
      isMounted = false
      if (authCheckTimeout) {
        clearTimeout(authCheckTimeout)
      }
    }
  }, [authService])

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      dispatch({ type: "SET_LOADING", payload: true })
      try {
        const response = await authService.login(credentials)

        if (!response.success || !response.data) {
          throw new Error("INVALID_RESPONSE: Backend returned invalid response structure")
        }

        const { user, accessToken, refreshToken } = response.data

        if (!user || !accessToken || !refreshToken) {
          throw new Error("INCOMPLETE_DATA: Missing user, accessToken, or refreshToken in response")
        }

        authService.storeAuth(accessToken, refreshToken, user)
        dispatch({ type: "SET_USER", payload: { user, token: accessToken } })
      } catch (error) {
        dispatch({ type: "CLEAR_AUTH" })
        throw error
      }
    },
    [authService],
  )

  const logout = useCallback(async () => {
    const { refreshToken } = authService.getStoredAuth()

    dispatch({ type: "CLEAR_AUTH" })
    authService.clearAuth()

    if (refreshToken) {
      try {
        await authService.logout(refreshToken)
      } catch (error) {
        console.warn("Logout server notification failed:", error)
      }
    }
  }, [authService])

  const refreshAuth = useCallback(async () => {
    const { refreshToken } = authService.getStoredAuth()
    if (!refreshToken) {
      dispatch({ type: "CLEAR_AUTH" })
      return
    }

    try {
      const response = await authService.refreshToken(refreshToken)
      if (response.success && response.data) {
        const { user, accessToken, refreshToken: newRefreshToken } = response.data
        authService.storeAuth(accessToken, newRefreshToken, user)
        dispatch({ type: "SET_USER", payload: { user, token: accessToken } })
      } else {
        throw new Error("Refresh response invalid")
      }
    } catch (error) {
      console.warn("Token refresh failed:", error)
      authService.clearAuth()
      dispatch({ type: "CLEAR_AUTH" })
    }
  }, [authService])

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
