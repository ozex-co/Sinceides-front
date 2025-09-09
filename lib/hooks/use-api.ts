"use client"

import useSWR from "swr"
import { apiClient } from "@/lib/api"
import type { User, Course, Lesson, Category, Enrollment, SearchFilters, PaginatedResponse } from "../api-types"

const fetcher = async (url: string) => {
  const [endpoint, ...params] = url.split("|")

  try {
    switch (endpoint) {
      case "users":
        return await apiClient.getUsers(params[0] ? JSON.parse(params[0]) : undefined)
      case "user":
        if (!params[0]) throw new Error("User ID is required")
        return await apiClient.getUserById(params[0])
      case "courses":
        return await apiClient.getCourses(params[0] ? JSON.parse(params[0]) : undefined)
      case "course":
        if (!params[0]) throw new Error("Course ID is required")
        return await apiClient.getCourseById(params[0])
      case "lessons":
        if (!params[0]) throw new Error("Course ID is required for lessons")
        return await apiClient.getLessonsByCourse(params[0], params[1] ? JSON.parse(params[1]) : undefined)
      case "categories":
        return await apiClient.getCategories()
      case "enrollments":
        return await apiClient.getEnrollments(params[0] ? JSON.parse(params[0]) : undefined)
      case "admin-dashboard":
        return await apiClient.getAdminDashboard()
      default:
        throw new Error(`Unknown endpoint: ${endpoint}`)
    }
  } catch (error) {
    console.error(`[v0] API fetcher error for ${endpoint}:`, error)
    throw error
  }
}

const swrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  dedupingInterval: 5000, // Prevent duplicate requests within 5 seconds
  errorRetryCount: 2,
  errorRetryInterval: 1000,
  onError: (error: any) => {
    console.error("[v0] SWR Error:", error)
  },
}

// Users hooks
export function useUsers(filters?: SearchFilters) {
  const key = filters ? `users|${JSON.stringify(filters)}` : "users"
  return useSWR<{ success: boolean; data: PaginatedResponse<User> }>(key, fetcher, swrConfig)
}

export function useUser(id: string) {
  return useSWR<{ success: boolean; data: User }>(id ? `user|${id}` : null, fetcher, {
    ...swrConfig,
    revalidateOnMount: true,
  })
}

// Courses hooks
export function useCourses(filters?: SearchFilters) {
  const key = filters ? `courses|${JSON.stringify(filters)}` : "courses"
  return useSWR<{ success: boolean; data: PaginatedResponse<Course> }>(key, fetcher, swrConfig)
}

export function useCourse(id: string) {
  return useSWR<{ success: boolean; data: Course }>(id ? `course|${id}` : null, fetcher, {
    ...swrConfig,
    revalidateOnMount: true,
  })
}

// Lessons hooks
export function useLessons(courseId: string, filters?: SearchFilters) {
  const key = filters ? `lessons|${courseId}|${JSON.stringify(filters)}` : `lessons|${courseId}`
  return useSWR<{ success: boolean; data: PaginatedResponse<Lesson> }>(courseId ? key : null, fetcher, swrConfig)
}

// Categories hooks
export function useCategories() {
  return useSWR<{ success: boolean; data: Category[] }>("categories", fetcher, {
    ...swrConfig,
    revalidateOnMount: false, // Categories don't change often
  })
}

// Enrollments hooks
export function useEnrollments(filters?: SearchFilters) {
  const key = filters ? `enrollments|${JSON.stringify(filters)}` : "enrollments"
  return useSWR<{ success: boolean; data: PaginatedResponse<Enrollment> }>(key, fetcher, swrConfig)
}

// Admin hooks
export function useAdminDashboard() {
  return useSWR<{ success: boolean; data: any }>("admin-dashboard", fetcher, {
    ...swrConfig,
    refreshInterval: 30000, // Refresh every 30 seconds for dashboard
  })
}

export function useApiMutation() {
  return {
    createUser: async (data: Partial<User>) => {
      const result = await apiClient.register(data as any)
      return result
    },
    updateUser: async (id: string, data: Partial<User>) => {
      const result = await apiClient.updateUser(id, data)
      return result
    },
    deleteUser: async (id: string) => {
      const result = await apiClient.deleteUser(id)
      return result
    },
    createCourse: async (data: Omit<Course, "id" | "createdAt" | "updatedAt">) => {
      const result = await apiClient.createCourse(data)
      return result
    },
    updateCourse: async (id: string, data: Partial<Course>) => {
      const result = await apiClient.updateCourse(id, data)
      return result
    },
    deleteCourse: async (id: string) => {
      const result = await apiClient.deleteCourse(id)
      return result
    },
  }
}
