import { EnrollmentTable } from "@/components/enrollments/enrollment-table"

export default function EnrollmentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Enrollments</h1>
        <p className="text-muted-foreground">Manage student course enrollments and track progress</p>
      </div>

      <EnrollmentTable />
    </div>
  )
}
