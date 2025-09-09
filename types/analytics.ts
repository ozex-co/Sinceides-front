export interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalCourses: number
  publishedCourses: number
  totalEnrollments: number
  completedEnrollments: number
  totalRevenue: number
  monthlyRevenue: number
  averageCompletionRate: number
  averageRating: number
}

export interface UserActivityData {
  date: string
  newUsers: number
  activeUsers: number
  completions: number
}

export interface CourseAnalytics {
  courseId: string
  courseName: string
  enrollments: number
  completions: number
  completionRate: number
  averageRating: number
  revenue: number
  atRiskStudents: number
}

export interface CompletionPrediction {
  userId: string
  courseId: string
  predictionScore: number
  completionProbability: number
  estimatedCompletionDate: string
  riskFactors: string[]
  recommendations: string[]
}

export interface AtRiskStudent {
  userId: string
  userName: string
  userEmail: string
  courseId: string
  courseName: string
  riskScore: number
  lastActivity: string
  progressPercentage: number
  riskFactors: string[]
  interventionRecommendations: string[]
}

export interface UserReport {
  user: {
    id: string
    name: string
    email: string
    role: string
    createdAt: string
    lastLoginAt: string
  }
  enrollments: {
    total: number
    completed: number
    inProgress: number
    completionRate: number
  }
  activity: {
    totalTimeSpent: number
    averageSessionDuration: number
    lastActivity: string
    loginFrequency: number
  }
  performance: {
    averageScore: number
    certificatesEarned: number
    challengesCompleted: number
  }
  courses: Array<{
    id: string
    title: string
    progress: number
    status: string
    enrolledAt: string
    completedAt?: string
  }>
}

export interface RevenueData {
  month: string
  revenue: number
  enrollments: number
  averageOrderValue: number
}

export interface PopularCourse {
  id: string
  title: string
  enrollments: number
  revenue: number
  rating: number
  completionRate: number
}
