import { type NextRequest, NextResponse } from "next/server"
import type { User, PaginatedResponse } from "@/lib/api-types"

// Mock users data - replace with actual database queries
const mockUsers: User[] = [
  {
    id: "011a20bd-704e-4a41-909f-1703ad1ec6f8",
    name: "Test Student",
    email: "student_1755646797302@test.com",
    phoneNumber: "+1234567890",
    dateOfBirth: "2025-08-19T23:39:59.089Z",
    country: "Updated Country",
    gender: "Male",
    role: "STUDENT",
    profilePictureUrl: null,
    isBlocked: false,
    createdAt: "2025-08-19T23:39:59.090Z",
    updatedAt: "2025-08-19T23:40:29.499Z",
  },
  {
    id: "01d99d93-cbc7-4ba2-86a8-f365b62536cd",
    name: "John Admin",
    email: "admin@example.com",
    phoneNumber: "+1987654321",
    dateOfBirth: "1990-01-15T00:00:00.000Z",
    country: "United States",
    gender: "Male",
    role: "ADMIN",
    profilePictureUrl: null,
    isBlocked: false,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z",
  },
  {
    id: "02e88e94-dcd8-5c3-97b9-g476c73647de",
    name: "Sarah Instructor",
    email: "instructor@example.com",
    phoneNumber: "+1555123456",
    dateOfBirth: "1985-06-20T00:00:00.000Z",
    country: "Canada",
    gender: "Female",
    role: "INSTRUCTOR",
    profilePictureUrl: null,
    isBlocked: false,
    createdAt: "2025-01-02T00:00:00.000Z",
    updatedAt: "2025-01-02T00:00:00.000Z",
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const role = searchParams.get("role")
    const search = searchParams.get("search")
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    console.log("[v0] Users API: Fetching users with filters", { role, search, limit })

    let filteredUsers = mockUsers

    // Filter by role
    if (role && role !== "ALL") {
      filteredUsers = filteredUsers.filter((user) => user.role === role)
    }

    // Filter by search term
    if (search) {
      const searchLower = search.toLowerCase()
      filteredUsers = filteredUsers.filter(
        (user) => user.name.toLowerCase().includes(searchLower) || user.email.toLowerCase().includes(searchLower),
      )
    }

    // Apply limit
    filteredUsers = filteredUsers.slice(0, limit)

    const response: PaginatedResponse<User> = {
      data: filteredUsers,
      pagination: {
        total: filteredUsers.length,
        limit,
        cursor: null,
        hasMore: false,
      },
    }

    return NextResponse.json({
      success: true,
      data: response,
    })
  } catch (error) {
    console.error("[v0] Users API Error:", error)

    return NextResponse.json(
      {
        success: false,
        error: {
          message: "Failed to fetch users",
          code: "USERS_ERROR",
        },
      },
      { status: 500 },
    )
  }
}
