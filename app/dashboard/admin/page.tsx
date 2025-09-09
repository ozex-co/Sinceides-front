"use client"

import { SystemHealthCard } from "@/components/admin/system-health"
import { DeletedItemsTable } from "@/components/admin/deleted-items"

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">System Administration</h1>
        <p className="text-muted-foreground">Monitor system health and manage administrative tasks.</p>
      </div>

      <div className="grid gap-6">
        <SystemHealthCard />
        <DeletedItemsTable />
      </div>
    </div>
  )
}
