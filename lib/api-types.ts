export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
  deletedAt?: string
}

export interface User extends BaseEntity {
  name: string
  email: string
  phoneNumber: string
  dateOfBirth: string
  country: string
  gender: "MALE" | "FEMALE" | "OTHER"
  role: "ADMIN" | "INSTRUCTOR" | "HR" | "SUPPORT" | "STUDENT"
  profilePictureUrl?: string
  enrolledCourseIds: string[]
  isBlocked: boolean
  assignedHrId?: string
  challengeSubmissions?: Record<string, UserChallengeSubmission>
}

export interface Course extends BaseEntity {
  title: string
  description: string
  thumbnailUrl?: string
  instructorId: string
  totalLessons: number
  categoryId: string
  language: string
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
  tags: string[]
  studentIds: string[]
  firstPublishDate?: string
}

export interface Lesson extends BaseEntity {
  courseId: string
  lessonNumber: number
  title: string
  description: string
  videoUrl?: string
  attachments: string[]
  thumbnailUrl?: string
  instructorId: string
  durationMinutes: number
}

export interface Category extends BaseEntity {
  name: string
  description: string
}

export interface Enrollment extends BaseEntity {
  userId: string
  courseId: string
  lessonsCompleted: string[]
  rating?: number
  completedAt?: string
}

export interface SupportConversation extends BaseEntity {
  userId: string
  supportId?: string
  status: "OPEN" | "CLOSED" | "PENDING"
  messages: Message[]
}

export interface Message {
  id: string
  senderId: string
  content: string
  timestamp: string
  read: boolean
}

export interface Roadmap extends BaseEntity {
  title: string
  description: string
  thumbnailUrl?: string
  introVideoUrl?: string
  estimatedHours: number
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
  categoryId: string
  courseIds: string[]
  enrolledUserIds: string[]
  isPublished: boolean
  tags: string[]
  instructorId: string
  objectives: string[]
  prerequisites: string[]
}

export interface Challenge extends BaseEntity {
  title: string
  description: string
  type: "QUIZ" | "CODING" | "PROJECT"
  status: "UPCOMING" | "ACTIVE" | "ENDED"
  startDate: string
  endDate: string
  questions: Question[]
  totalPoints: number
  durationMinutes: number
  participants: string[]
  leaderboard: LeaderboardEntry[]
}

export interface Question {
  id: string
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "ESSAY"
  question: string
  options?: string[]
  correctAnswer: number | string
  points: number
  explanation?: string
}

export interface LeaderboardEntry {
  userId: string
  score: number
  timeSpent: number
  completedAt: string
  rank?: number
  userName?: string
}

export interface UserChallengeSubmission {
  answers: number[]
  score: number
  timeSpent: number
  completedAt: string
  rank?: number
}

export interface Exam extends BaseEntity {
  courseId: string
  lessonId?: string
  title: string
  description: string
  type: "QUIZ" | "MIDTERM" | "FINAL"
  durationMinutes: number
  passingScore: number
  questions: Question[]
  maxAttempts: number
  availableFrom?: string
  availableUntil?: string
}

export interface ExamAttempt extends BaseEntity {
  userId: string
  examId: string
  answers: { questionId: string; answer: string | number }[]
  score: number
  passed: boolean
  timeSpent: number
}

export interface Certificate extends BaseEntity {
  userId: string
  courseId: string
  issueDate: string
  certificateUrl: string
  verificationCode: string
  grade?: string
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data: T
  error?: {
    message: string
    code?: string
  }
}

export interface PaginatedResponse<T> {
  data: T[]
  nextCursor: string | null
  hasMore: boolean
  total?: number
}

// Dashboard Types
export interface AdminDashboard {
  blockedUsers: number
  deletedItems: {
    users: number
    courses: number
    lessons: number
    categories: number
    enrollments: number
    conversations: number
  }
  supportMetrics: {
    openConversations: number
    closedConversations: number
    averageMessages: number
  }
  courseAggregates: {
    totalCourses: number
    averageStudents: number
    topCourses: Course[]
  }
}

// Search and Filter Types
export interface SearchFilters {
  query?: string
  role?: User["role"]
  status?: string
  category?: string
  level?: Course["level"]
  dateFrom?: string
  dateTo?: string
  limit?: number
  cursor?: string
}

export interface UserReport {
  user: User
  enrollments: Enrollment[]
  progress: {
    totalCourses: number
    completedCourses: number
    totalLessons: number
    completedLessons: number
  }
  supportConversations: SupportConversation[]
}

export type ExportFormat = "CSV" | "PDF" | "JSON"
