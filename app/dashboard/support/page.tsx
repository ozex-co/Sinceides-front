"use client"

import { SupportTable } from "@/components/support/support-table"

export default function SupportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Support Management</h1>
        <p className="text-muted-foreground">Manage support conversations and help users resolve their issues.</p>
      </div>

      <SupportTable />
    </div>
  )
}
