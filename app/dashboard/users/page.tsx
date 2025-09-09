import { UserStats } from "@/components/users/user-stats"
import { UserTable } from "@/components/users/user-table"

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">User Management</h1>
        <p className="text-muted-foreground">
          Manage platform users, roles, and permissions. Complete CRUD operations with role-based access control.
        </p>
      </div>

      <UserStats />
      <UserTable />
    </div>
  )
}
