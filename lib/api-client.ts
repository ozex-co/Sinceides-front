import type {
  User,
  Course,
  Lesson,
  Category,
  Enrollment,
  SupportConversation,
  Roadmap,
  Challenge,
  Exam,
  Certificate,
  AdminDashboard,
  UserReport,
  ApiResponse,
  PaginatedResponse,
  SearchFilters,
  LeaderboardEntry,
} from "./api-types"

const API_BASE_URL = (() => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL

  if (!envUrl) {
    if (process.env.NODE_ENV === "development") {
      console.warn("NEXT_PUBLIC_API_URL not set, using localhost fallback")
      return "http://localhost:8000/api"
    }
    throw new Error(
      "CONFIGURATION_ERROR: NEXT_PUBLIC_API_URL environment variable is not set. Please configure your backend API URL.",
    )
  }

  // Clean and validate the URL
  let cleanUrl = envUrl.trim()

  // Add https:// if no protocol specified
  if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
    cleanUrl = `https://${cleanUrl}`
  }

  // Remove trailing slash if present
  cleanUrl = cleanUrl.replace(/\/$/, "")

  // Ensure it doesn't end with /api/api
  const finalUrl = cleanUrl.endsWith("/api") ? cleanUrl : `${cleanUrl}/api`

  return finalUrl
})()

class ApiClient {
  private retryAttempts = 3
  private retryDelay = 1000

  private getAuthHeaders(): HeadersInit {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          headers: this.getAuthHeaders(),
          ...options,
        })

        if (!response.ok) {
          if (response.status === 401) {
            // Clear invalid tokens to prevent auth loops
            if (typeof window !== "undefined") {
              localStorage.removeItem("accessToken")
              localStorage.removeItem("refreshToken")
            }
            throw new Error("AUTHENTICATION_ERROR: Invalid credentials or session expired")
          }
          if (response.status === 403) {
            throw new Error("AUTHORIZATION_ERROR: Access denied")
          }
          if (response.status >= 500) {
            throw new Error(`SERVER_ERROR: Server error ${response.status}`)
          }

          let errorData
          try {
            errorData = await response.json()
          } catch {
            errorData = { message: `HTTP ${response.status}: ${response.statusText}` }
          }
          throw new Error(`CLIENT_ERROR: ${errorData.message || `HTTP ${response.status}`}`)
        }

        try {
          return await response.json()
        } catch (error) {
          console.error("Failed to parse JSON response:", error)
          throw new Error("PARSE_ERROR: Invalid JSON response from server")
        }
      } catch (error) {
        if (attempt === this.retryAttempts) {
          if (error instanceof TypeError && error.message.includes("fetch")) {
            throw new Error("NETWORK_ERROR: Unable to connect to server. Please check your internet connection.")
          }
          throw error
        }
        await new Promise((resolve) => setTimeout(resolve, this.retryDelay * attempt))
      }
    }

    throw new Error("NETWORK_ERROR: Max retry attempts reached")
  }

  // Authentication
  async login(email: string, password: string) {
    return this.request<{ user: User; accessToken: string; refreshToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  async register(userData: {
    name: string
    email: string
    password: string
    phoneNumber: string
    role: User["role"]
  }) {
    return this.request<{ user: User; accessToken: string; refreshToken: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    })
  }

  async refreshToken(refreshToken: string) {
    return this.request<{ accessToken: string; refreshToken: string }>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    })
  }

  async logout(refreshToken: string) {
    return this.request<void>("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    })
  }

  // Users
  async getUsers(filters?: SearchFilters) {
    const params = new URLSearchParams()
    if (filters?.role) params.append("role", filters.role)
    if (filters?.limit) params.append("limit", filters.limit.toString())
    if (filters?.cursor) params.append("cursor", filters.cursor)
    if (filters?.query) params.append("search", filters.query)

    return this.request<PaginatedResponse<User>>(`/users?${params}`)
  }

  async getUserById(id: string) {
    return this.request<User>(`/users/${id}`)
  }

  async updateUser(id: string, data: Partial<User>) {
    return this.request<User>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteUser(id: string) {
    return this.request<void>(`/users/${id}`, { method: "DELETE" })
  }

  async restoreUser(id: string) {
    return this.request<void>(`/users/${id}/restore`, { method: "POST" })
  }

  async blockUser(id: string) {
    return this.request<void>(`/users/${id}/block`, { method: "PUT" })
  }

  async unblockUser(id: string) {
    return this.request<void>(`/users/${id}/unblock`, { method: "PUT" })
  }

  async getUserReport(id: string) {
    return this.request<UserReport>(`/users/${id}/report`)
  }

  async getDashboardStats() {
    return this.request<any>("/admin/dashboard")
  }

  // Courses
  async getCourses(filters?: SearchFilters) {
    const params = new URLSearchParams()
    if (filters?.query) params.append("search", filters.query)
    if (filters?.category) params.append("category", filters.category)
    if (filters?.level) params.append("level", filters.level)
    if (filters?.limit) params.append("limit", filters.limit.toString())
    if (filters?.cursor) params.append("cursor", filters.cursor)

    return this.request<PaginatedResponse<Course>>(`/courses?${params}`)
  }

  async getCourseById(id: string) {
    return this.request<Course>(`/courses/${id}`)
  }

  async createCourse(data: Omit<Course, "id" | "createdAt" | "updatedAt">) {
    return this.request<Course>("/courses", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateCourse(id: string, data: Partial<Course>) {
    return this.request<Course>(`/courses/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteCourse(id: string) {
    return this.request<void>(`/courses/${id}`, { method: "DELETE" })
  }

  async restoreCourse(id: string) {
    return this.request<void>(`/courses/${id}/restore`, { method: "POST" })
  }

  // Lessons
  async getLessonsByCourse(courseId: string, filters?: SearchFilters) {
    const params = new URLSearchParams()
    if (filters?.limit) params.append("limit", filters.limit.toString())
    if (filters?.cursor) params.append("cursor", filters.cursor)

    return this.request<PaginatedResponse<Lesson>>(`/courses/${courseId}/lessons?${params}`)
  }

  async getLessonById(courseId: string, lessonId: string) {
    return this.request<Lesson>(`/courses/${courseId}/lessons/${lessonId}`)
  }

  async createLesson(courseId: string, data: Omit<Lesson, "id" | "createdAt" | "updatedAt" | "courseId">) {
    return this.request<Lesson>(`/courses/${courseId}/lessons`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateLesson(courseId: string, lessonId: string, data: Partial<Lesson>) {
    return this.request<Lesson>(`/courses/${courseId}/lessons/${lessonId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteLesson(courseId: string, lessonId: string) {
    return this.request<void>(`/courses/${courseId}/lessons/${lessonId}`, { method: "DELETE" })
  }

  async restoreLesson(courseId: string, lessonId: string) {
    return this.request<void>(`/courses/${courseId}/lessons/${lessonId}/restore`, { method: "POST" })
  }

  async permanentDeleteLesson(courseId: string, lessonId: string) {
    return this.request<void>(`/courses/${courseId}/lessons/${lessonId}/permanent`, { method: "DELETE" })
  }

  // Categories
  async getCategories() {
    return this.request<Category[]>("/categories")
  }

  async getCategoryById(id: string) {
    return this.request<Category>(`/categories/${id}`)
  }

  async createCategory(data: Omit<Category, "id" | "createdAt" | "updatedAt">) {
    return this.request<Category>("/categories", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateCategory(id: string, data: Partial<Category>) {
    return this.request<Category>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async deleteCategory(id: string) {
    return this.request<void>(`/categories/${id}`, { method: "DELETE" })
  }

  async restoreCategory(id: string) {
    return this.request<void>(`/categories/${id}/restore`, { method: "POST" })
  }

  async permanentDeleteCategory(id: string) {
    return this.request<void>(`/categories/${id}/permanent`, { method: "DELETE" })
  }

  // Enrollments
  async getEnrollments(filters?: SearchFilters) {
    const params = new URLSearchParams()
    if (filters?.limit) params.append("limit", filters.limit.toString())
    if (filters?.cursor) params.append("cursor", filters.cursor)

    return this.request<PaginatedResponse<Enrollment>>(`/enrollments?${params}`)
  }

  async getEnrollment(userId: string, courseId: string) {
    return this.request<Enrollment>(`/enrollments/${userId}/${courseId}`)
  }

  async createEnrollment(data: { userId: string; courseId: string }) {
    return this.request<Enrollment>("/enrollments", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateProgress(data: { enrollmentId: string; lessonId: string; rating?: number }) {
    return this.request<{ enrollment: Enrollment; completed: boolean }>("/enrollments/progress", {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  // Support
  async createSupportConversation(userId: string) {
    return this.request<SupportConversation>("/support/conversations", {
      method: "POST",
      body: JSON.stringify({ userId }),
    })
  }

  async addSupportMessage(conversationId: string, data: { senderId: string; content: string }) {
    return this.request<void>(`/support/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Roadmaps
  async getRoadmaps(filters?: SearchFilters) {
    const params = new URLSearchParams()
    if (filters?.limit) params.append("limit", filters.limit.toString())
    if (filters?.cursor) params.append("cursor", filters.cursor)

    return this.request<PaginatedResponse<Roadmap>>(`/roadmaps?${params}`)
  }

  async getRoadmapById(id: string) {
    return this.request<Roadmap>(`/roadmaps/${id}`)
  }

  async createRoadmap(data: Omit<Roadmap, "id" | "createdAt" | "updatedAt">) {
    return this.request<Roadmap>("/roadmaps", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async enrollInRoadmap(roadmapId: string, userId: string) {
    return this.request<void>(`/roadmaps/${roadmapId}/enroll`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    })
  }

  // Challenges
  async getChallenges(type?: "active" | "upcoming" | "ended", filters?: SearchFilters) {
    const params = new URLSearchParams()
    if (type) params.append("type", type)
    if (filters?.limit) params.append("limit", filters.limit.toString())
    if (filters?.cursor) params.append("cursor", filters.cursor)

    return this.request<PaginatedResponse<Challenge>>(`/challenges?${params}`)
  }

  async getChallengeById(id: string) {
    return this.request<Challenge>(`/challenges/${id}`)
  }

  async createChallenge(data: Omit<Challenge, "id" | "createdAt" | "updatedAt">) {
    return this.request<Challenge>("/challenges", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async submitChallenge(challengeId: string, data: { userId: string; answers: number[]; timeSpent: number }) {
    return this.request<{ score: number; rank?: number; correctAnswers: number[] }>(
      `/challenges/${challengeId}/submit`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    )
  }

  async getChallengeLeaderboard(challengeId: string, limit = 20) {
    return this.request<LeaderboardEntry[]>(`/challenges/${challengeId}/leaderboard?limit=${limit}`)
  }

  // Exams
  async createExam(data: Omit<Exam, "id" | "createdAt" | "updatedAt">) {
    return this.request<Exam>("/exams", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getExamById(id: string) {
    return this.request<Exam>(`/exams/${id}`)
  }

  async submitExam(
    examId: string,
    data: {
      userId: string
      answers: { questionId: string; answer: string | number }[]
      timeSpent: number
    },
  ) {
    return this.request<{ score: number; passed: boolean; correctAnswers: Record<string, any> }>(
      `/exams/${examId}/submit`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    )
  }

  // Certificates
  async getCertificates(userId?: string) {
    const params = userId ? `?userId=${userId}` : ""
    return this.request<Certificate[]>(`/certificates${params}`)
  }

  async verifyCertificate(code: string) {
    return this.request<{ valid: boolean; certificate?: Certificate }>(`/certificates/verify/${code}`)
  }

  // Admin
  async getAdminDashboard() {
    return this.request<AdminDashboard>("/admin/dashboard")
  }

  async getBinItems() {
    return this.request<{
      users: User[]
      courses: Course[]
      lessons: Lesson[]
      categories: Category[]
      enrollments: Enrollment[]
      conversations: SupportConversation[]
    }>("/bin")
  }

  async restoreItem(collection: string, id: string) {
    return this.request<void>(`/${collection}/${id}/restore`, { method: "POST" })
  }

  async permanentDeleteItem(collection: string, id: string) {
    return this.request<void>(`/${collection}/${id}/permanent`, { method: "DELETE" })
  }

  // HR
  async getInstructors() {
    return this.request<User[]>("/hr/instructors")
  }

  async assignInstructor(instructorId: string, hrId: string) {
    return this.request<void>("/hr/assign-instructor", {
      method: "POST",
      body: JSON.stringify({ instructorId, hrId }),
    })
  }

  // Analytics
  async getUserPrediction(userId: string, courseId: string) {
    return this.request<any>(`/analytics/${userId}/courses/${courseId}/prediction`)
  }

  async getAtRiskStudents(courseId: string) {
    return this.request<User[]>(`/analytics/courses/${courseId}/at-risk-students`)
  }

  // File Upload
  async uploadFile(file: File, folder?: string) {
    const formData = new FormData()
    formData.append("file", file)
    if (folder) formData.append("folder", folder)

    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null

    return fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    }).then((res) => res.json())
  }

  // Health Check
  async healthCheck() {
    return this.request<{ status: string; timestamp: string }>("/health")
  }

  async getSystemHealth() {
    return this.request<{
      status: "healthy" | "warning" | "error"
      uptime: number
      memory: {
        used: number
        total: number
        percentage: number
      }
      database: {
        status: "connected" | "disconnected"
        responseTime: number
      }
      redis: {
        status: "connected" | "disconnected"
        responseTime: number
      }
      storage: {
        status: "available" | "unavailable"
        usage: number
      }
    }>("/admin/system-health")
  }
}

export const apiClient = new ApiClient()
export const ApiClient_Singleton = {
  getInstance: () => apiClient,
}
export { ApiClient }
