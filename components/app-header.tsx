"use client"

import { useDerivedStats } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Bell, Search, CircleDot } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function AppHeader() {
  const stats = useDerivedStats()

  return (
    <header className="flex h-[46px] shrink-0 items-center justify-between border-b border-border bg-card px-4">
      {/* Left: search */}
      <div className="relative hidden md:block">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search orders, items..."
          className="h-7 w-[220px] bg-muted/50 border-0 pl-8 text-[12px] placeholder:text-muted-foreground/60 focus-visible:ring-1 focus-visible:ring-ring"
        />
      </div>

      {/* Center: live ticker */}
      <div className="hidden items-center gap-4 lg:flex">
        <LiveMetric label="Revenue" value={`$${stats.revenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
        <Sep />
        <LiveMetric label="Orders" value={stats.orderCount.toString()} />
        <Sep />
        <LiveMetric label="Avg" value={`$${stats.avgValue.toFixed(2)}`} />
        <Sep />
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">Active</span>
          <Badge className="h-[18px] rounded-[3px] bg-primary/10 px-1.5 text-[10px] font-semibold text-primary border-0 hover:bg-primary/10 tabular-nums">
            {stats.preparing + stats.ready}
          </Badge>
        </div>
      </div>

      {/* Right: user */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 mr-1">
          <CircleDot className="h-2.5 w-2.5 text-success fill-success" />
          <span className="text-[11px] font-medium text-success">Live</span>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground">
          <Bell className="h-3.5 w-3.5" />
          <span className="sr-only">Notifications</span>
        </Button>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-1.5">
          <div className="hidden text-right sm:block">
            <p className="text-[11px] font-medium text-foreground leading-none">Sarah M.</p>
            <p className="text-[10px] text-muted-foreground leading-none mt-px">Manager</p>
          </div>
          <Avatar className="h-6 w-6">
            <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-semibold">
              SM
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  )
}

function LiveMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</span>
      <span className="text-[12px] font-semibold text-foreground tabular-nums">{value}</span>
    </div>
  )
}

function Sep() {
  return <div className="h-3 w-px bg-border" />
}
