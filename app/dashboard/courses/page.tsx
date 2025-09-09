import { CourseStats } from "@/components/courses/course-stats"
import { CourseTable } from "@/components/courses/course-table"

export default function CoursesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Course Management</h1>
        <p className="text-muted-foreground">Manage courses, lessons, and educational content</p>
      </div>

      <CourseStats />
      <CourseTable />
    </div>
  )
}
