export interface Roadmap {
  id: string
  title: string
  description: string
  courses: RoadmapCourse[]
  estimatedDuration: number
  difficulty: "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
  isPublished: boolean
  createdAt: string
  updatedAt: string
  enrollmentsCount?: number
}

export interface RoadmapCourse {
  courseId: string
  order: number
  isRequired: boolean
  course?: {
    id: string
    title: string
    duration: number
  }
}

export interface Challenge {
  id: string
  title: string
  description: string
  type: "QUIZ" | "CODING" | "PROJECT"
  difficulty: "EASY" | "MEDIUM" | "HARD"
  points: number
  timeLimit?: number
  startDate: string
  endDate: string
  questions: ChallengeQuestion[]
  isActive: boolean
  participantsCount?: number
  createdAt: string
  updatedAt: string
}

export interface ChallengeQuestion {
  id: string
  question: string
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "CODE"
  options?: string[]
  correctAnswer: string
  points: number
}

export interface ChallengeSubmission {
  id: string
  challengeId: string
  userId: string
  answers: Record<string, string>
  score: number
  timeSpent: number
  submittedAt: string
}

export interface LeaderboardEntry {
  userId: string
  userName: string
  score: number
  timeSpent: number
  rank: number
  submittedAt: string
}

export interface Exam {
  id: string
  title: string
  description: string
  courseId?: string
  duration: number
  passingScore: number
  questions: ExamQuestion[]
  isPublished: boolean
  createdAt: string
  updatedAt: string
  attemptsCount?: number
}

export interface ExamQuestion {
  id: string
  question: string
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER"
  options?: string[]
  correctAnswer: string
  points: number
}

export interface Certificate {
  id: string
  userId: string
  examId: string
  courseId?: string
  code: string
  issuedAt: string
  expiresAt?: string
  score: number
  exam?: {
    title: string
  }
  course?: {
    title: string
  }
}

export interface Enrollment {
  id: string
  userId: string
  courseId: string
  enrolledAt: string
  completedAt?: string
  progress: number
  status: "ACTIVE" | "COMPLETED" | "DROPPED"
  user?: {
    id: string
    name: string
    email: string
  }
  course?: {
    id: string
    title: string
    instructor?: {
      name: string
    }
  }
}

export interface LearningProfile {
  userId: string
  learningStyle: "VISUAL" | "AUDITORY" | "KINESTHETIC" | "READING"
  preferredPace: "SLOW" | "MEDIUM" | "FAST"
  strengths: string[]
  weaknesses: string[]
  interests: string[]
  goals: string[]
  createdAt: string
  updatedAt: string
}

export interface Recommendation {
  id: string
  userId: string
  type: "COURSE" | "ROADMAP" | "CHALLENGE"
  itemId: string
  title: string
  description: string
  reason: string
  confidence: number
  createdAt: string
}
