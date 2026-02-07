"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Construction } from "lucide-react"

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-1 items-center justify-center p-6">
      <Card className="w-full max-w-md border border-border bg-card">
        <CardContent className="flex flex-col items-center gap-4 p-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted">
            <Construction className="h-7 w-7 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">
              {title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              This section is under development and will be available soon.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
