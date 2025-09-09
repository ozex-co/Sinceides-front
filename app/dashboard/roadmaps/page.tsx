import { RoadmapTable } from "@/components/roadmaps/roadmap-table"

export default function RoadmapsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Learning Paths</h1>
        <p className="text-muted-foreground">Create and manage structured learning journeys</p>
      </div>

      <RoadmapTable />
    </div>
  )
}
