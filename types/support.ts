export interface SupportConversation {
  id: string
  userId: string
  userName: string
  userEmail: string
  subject: string
  status: "open" | "in-progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "urgent"
  category: "technical" | "billing" | "course" | "account" | "other"
  createdAt: string
  updatedAt: string
  assignedTo?: string
  messages: SupportMessage[]
}

export interface SupportMessage {
  id: string
  conversationId: string
  senderId: string
  senderName: string
  senderRole: "user" | "support" | "admin"
  message: string
  attachments?: string[]
  createdAt: string
}

export interface DeletedItem {
  id: string
  collection: string
  title: string
  deletedAt: string
  deletedBy: string
  canRestore: boolean
}

export interface SystemHealth {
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
}

export interface InstructorAssignment {
  id: string
  instructorId: string
  instructorName: string
  instructorEmail: string
  hrId: string
  hrName: string
  assignedAt: string
  status: "active" | "inactive"
  courses: number
  students: number
}
