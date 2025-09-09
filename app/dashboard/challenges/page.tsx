import { ChallengeTable } from "@/components/challenges/challenge-table"

export default function ChallengesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Challenges</h1>
        <p className="text-muted-foreground">Manage gamified learning challenges and competitions</p>
      </div>

      <ChallengeTable />
    </div>
  )
}
