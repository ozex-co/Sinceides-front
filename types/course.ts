export interface Course {
  id: string
  title: string
  description: string
  shortDescription?: string
  categoryId?: string
  category?: Category
  instructorId: string
  instructor?: {
    id: string
    name: string
    email: string
  }
  thumbnailUrl?: string
  price?: number
  duration?: number
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
  isPublished: boolean
  deletedAt?: string | null
  createdAt: string
  updatedAt: string
  lessonsCount?: number
  enrollmentsCount?: number
}

export interface Lesson {
  id: string
  title: string
  description: string
  content: string
  courseId: string
  order: number
  duration?: number
  videoUrl?: string
  attachments?: LessonAttachment[]
  isPublished: boolean
  deletedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface LessonAttachment {
  id: string
  name: string
  url: string
  type: string
  size: number
}

export interface Category {
  id: string
  name: string
  description?: string
  deletedAt?: string | null
  createdAt: string
  updatedAt: string
  coursesCount?: number
}

export interface CourseFormData {
  title: string
  description: string
  shortDescription?: string
  categoryId?: string
  price?: number
  duration?: number
  level: Course["level"]
  isPublished: boolean
  thumbnailUrl?: string
}

export interface LessonFormData {
  title: string
  description: string
  content: string
  order: number
  duration?: number
  videoUrl?: string
  isPublished: boolean
}
