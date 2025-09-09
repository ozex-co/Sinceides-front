"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect, useState, useCallback } from "react"

export interface NotificationData {
  id: string
  type: "success" | "error" | "warning" | "info"
  category: "frontend" | "network" | "server" | "authentication" | "validation" | "system"
  title: string
  message: string
  timestamp: Date
  read: boolean
  details?: string
  action?: {
    label: string
    onClick: () => void
  }
}

interface NotificationState {
  notifications: NotificationData[]
  unreadCount: number
}

interface NotificationContextType extends NotificationState {
  addNotification: (notification: Omit<NotificationData, "id" | "timestamp" | "read">) => void
  addErrorNotification: (error: Error | string, context?: string) => void
  addSuccessNotification: (message: string, details?: string) => void
  addWarningNotification: (message: string, details?: string) => void
  addInfoNotification: (message: string, details?: string) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  removeNotification: (id: string) => void
  clearAll: () => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

type NotificationAction =
  | { type: "ADD_NOTIFICATION"; payload: NotificationData }
  | { type: "MARK_AS_READ"; payload: string }
  | { type: "MARK_ALL_AS_READ" }
  | { type: "REMOVE_NOTIFICATION"; payload: string }
  | { type: "CLEAR_ALL" }
  | { type: "LOAD_NOTIFICATIONS"; payload: NotificationData[] }

const notificationReducer = (state: NotificationState, action: NotificationAction): NotificationState => {
  switch (action.type) {
    case "ADD_NOTIFICATION":
      const existingNotification = state.notifications.find(
        (n) => n.message === action.payload.message && n.type === action.payload.type,
      )
      if (existingNotification && Date.now() - existingNotification.timestamp.getTime() < 5000) {
        return state // Don't add duplicate within 5 seconds
      }

      return {
        notifications: [action.payload, ...state.notifications.slice(0, 24)], // Limit to 25 notifications
        unreadCount: state.unreadCount + 1,
      }
    case "MARK_AS_READ":
      return {
        notifications: state.notifications.map((n) => (n.id === action.payload ? { ...n, read: true } : n)),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }
    case "MARK_ALL_AS_READ":
      return {
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      }
    case "REMOVE_NOTIFICATION":
      const notification = state.notifications.find((n) => n.id === action.payload)
      return {
        notifications: state.notifications.filter((n) => n.id !== action.payload),
        unreadCount: notification && !notification.read ? state.unreadCount - 1 : state.unreadCount,
      }
    case "CLEAR_ALL":
      return {
        notifications: [],
        unreadCount: 0,
      }
    case "LOAD_NOTIFICATIONS":
      return {
        notifications: action.payload.slice(0, 25), // Limit loaded notifications
        unreadCount: action.payload.filter((n) => !n.read).length,
      }
    default:
      return state
  }
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
}

function categorizeError(error: Error | string): {
  category: NotificationData["category"]
  title: string
  message: string
  details?: string
} {
  const errorMessage = typeof error === "string" ? error : error.message
  const errorStack = typeof error === "string" ? undefined : error.stack

  const errorType = errorMessage.split(":")[0] || errorMessage.toLowerCase()

  switch (true) {
    case errorMessage.includes("CONFIGURATION_ERROR"):
      return {
        category: "system",
        title: "Configuration Error",
        message: "Backend API URL is not configured. Please contact system administrator.",
        details: errorMessage,
      }

    case errorMessage.includes("NETWORK_ERROR"):
    case errorType.includes("network"):
    case errorType.includes("fetch"):
      return {
        category: "network",
        title: "Network Error",
        message: "Unable to connect to the server. Please check your internet connection.",
        details: errorMessage,
      }

    case errorMessage.includes("AUTHENTICATION_ERROR"):
      return {
        category: "authentication",
        title: "Authentication Failed",
        message: "Invalid email or password. Please check your credentials and try again.",
        details: errorMessage,
      }

    case errorMessage.includes("AUTHORIZATION_ERROR"):
      return {
        category: "authentication",
        title: "Access Denied",
        message: "Your account is blocked or you don't have permission to access this system.",
        details: errorMessage,
      }

    case errorMessage.includes("SERVER_ERROR"):
      return {
        category: "server",
        title: "Server Error",
        message: "The server encountered an error. Please try again later or contact support.",
        details: errorMessage,
      }

    case errorMessage.includes("CLIENT_ERROR"):
      return {
        category: "validation",
        title: "Request Error",
        message: "There was an issue with your request. Please check your input and try again.",
        details: errorMessage,
      }

    case errorType.includes("validation"):
    case errorType.includes("required"):
      return {
        category: "validation",
        title: "Validation Error",
        message: "Please check your input and try again.",
        details: errorMessage,
      }

    default:
      return {
        category: "frontend",
        title: "Application Error",
        message: errorMessage || "An unexpected error occurred.",
        details: errorStack,
      }
  }
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(notificationReducer, initialState)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isClient) return

    try {
      const stored = localStorage.getItem("notifications")
      if (stored) {
        const notifications = JSON.parse(stored)
          .slice(0, 25) // Limit stored notifications
          .map((n: any) => ({
            ...n,
            timestamp: new Date(n.timestamp),
          }))
          .filter((n: any) => {
            const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000
            return n.timestamp.getTime() > threeDaysAgo
          })
        dispatch({ type: "LOAD_NOTIFICATIONS", payload: notifications })
      }
    } catch (error) {
      console.warn("Failed to load notifications from localStorage:", error)
      localStorage.removeItem("notifications")
    }

    const cleanupInterval = setInterval(
      () => {
        const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000
        dispatch({
          type: "LOAD_NOTIFICATIONS",
          payload: state.notifications.filter((n) => n.timestamp.getTime() > threeDaysAgo),
        })
      },
      4 * 60 * 60 * 1000,
    )

    return () => clearInterval(cleanupInterval)
  }, [isClient])

  useEffect(() => {
    if (!isClient) return

    const timeoutId = setTimeout(() => {
      try {
        const recentNotifications = state.notifications.slice(0, 25).filter((n) => {
          const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000
          return n.timestamp.getTime() > oneDayAgo
        })
        localStorage.setItem("notifications", JSON.stringify(recentNotifications))
      } catch (error) {
        console.warn("Failed to save notifications to localStorage:", error)
        try {
          localStorage.removeItem("notifications")
        } catch {}
      }
    }, 2000)

    return () => clearTimeout(timeoutId)
  }, [state.notifications, isClient])

  const addNotification = useCallback((notification: Omit<NotificationData, "id" | "timestamp" | "read">) => {
    const newNotification: NotificationData = {
      ...notification,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false,
    }

    dispatch({ type: "ADD_NOTIFICATION", payload: newNotification })
  }, [])

  const addErrorNotification = useCallback(
    (error: Error | string, context?: string) => {
      const { category, title, message, details } = categorizeError(error)

      addNotification({
        type: "error",
        category,
        title: context ? `${context}: ${title}` : title,
        message,
        details,
      })
    },
    [addNotification],
  )

  const addSuccessNotification = useCallback(
    (message: string, details?: string) => {
      addNotification({
        type: "success",
        category: "system",
        title: "Success",
        message,
        details,
      })
    },
    [addNotification],
  )

  const addWarningNotification = useCallback(
    (message: string, details?: string) => {
      addNotification({
        type: "warning",
        category: "system",
        title: "Warning",
        message,
        details,
      })
    },
    [addNotification],
  )

  const addInfoNotification = useCallback(
    (message: string, details?: string) => {
      addNotification({
        type: "info",
        category: "system",
        title: "Information",
        message,
        details,
      })
    },
    [addNotification],
  )

  const markAsRead = useCallback((id: string) => {
    dispatch({ type: "MARK_AS_READ", payload: id })
  }, [])

  const markAllAsRead = useCallback(() => {
    dispatch({ type: "MARK_ALL_AS_READ" })
  }, [])

  const removeNotification = useCallback((id: string) => {
    dispatch({ type: "REMOVE_NOTIFICATION", payload: id })
  }, [])

  const clearAll = useCallback(() => {
    dispatch({ type: "CLEAR_ALL" })
  }, [])

  return (
    <NotificationContext.Provider
      value={{
        ...state,
        addNotification,
        addErrorNotification,
        addSuccessNotification,
        addWarningNotification,
        addInfoNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider")
  }
  return context
}
