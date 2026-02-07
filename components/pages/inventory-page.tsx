"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStore, restockItem } from "@/lib/store"
import { AlertTriangle, CheckCircle, XCircle, Package, RotateCcw, DollarSign } from "lucide-react"

export function InventoryPage() {
  const { inventory } = useStore()
  const [filter, setFilter] = useState<"All" | "Normal" | "Low" | "Critical">("All")

  const counts = {
    total: inventory.length,
    normal: inventory.filter((i) => i.status === "Normal").length,
    low: inventory.filter((i) => i.status === "Low").length,
    critical: inventory.filter((i) => i.status === "Critical").length,
  }

  const totalValue = inventory.reduce((s, i) => s + i.stock * i.costPerUnit, 0)

  const filtered = filter === "All" ? inventory : inventory.filter(i => i.status === filter)

  const statCards = [
    { label: "Total Items", value: counts.total, icon: Package, color: "text-primary", bg: "bg-primary/8" },
    { label: "In Stock", value: counts.normal, icon: CheckCircle, color: "text-success", bg: "bg-success/8" },
    { label: "Low Stock", value: counts.low, icon: AlertTriangle, color: "text-chart-3", bg: "bg-chart-3/8" },
    { label: "Critical", value: counts.critical, icon: XCircle, color: "text-destructive", bg: "bg-destructive/8" },
  ]

  return (
    <div className="p-4 lg:p-5">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {statCards.map((card) => (
          <Card key={card.label} className="border border-border shadow-none">
            <CardContent className="flex items-center gap-3 p-3">
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.bg}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
              <div>
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">{card.label}</p>
                <p className="text-[18px] font-semibold text-foreground leading-none tabular-nums">{card.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
        <Card className="border border-border shadow-none">
          <CardContent className="flex items-center gap-3 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-chart-4/8">
              <DollarSign className="h-4 w-4 text-chart-4" />
            </div>
            <div>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Total Value</p>
              <p className="text-[18px] font-semibold text-foreground leading-none tabular-nums">${totalValue.toFixed(0)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter tabs */}
      <div className="mt-3 flex items-center gap-2">
        {(["All", "Normal", "Low", "Critical"] as const).map(f => (
          <button
            type="button"
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <Card className="mt-3 border border-border shadow-none">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b border-border">
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide">Ingredient</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 text-right uppercase tracking-wide">Stock</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 text-right uppercase tracking-wide">Capacity</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide w-[140px]">Level</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 text-right uppercase tracking-wide">Unit Cost</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 text-right uppercase tracking-wide">Value</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide">Restocked</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide w-[80px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const pct = (item.stock / item.maxStock) * 100
                const barColor =
                  item.status === "Critical"
                    ? "[&>div]:bg-destructive"
                    : item.status === "Low"
                      ? "[&>div]:bg-chart-3"
                      : "[&>div]:bg-success"
                return (
                  <TableRow key={item.id} className="border-b border-border/50 hover:bg-muted/30">
                    <TableCell className="text-[12px] font-medium text-foreground py-1.5 px-3">{item.name}</TableCell>
                    <TableCell className="text-[12px] font-semibold text-foreground py-1.5 px-3 text-right tabular-nums">
                      {item.stock} <span className="text-[10px] text-muted-foreground font-normal">{item.unit}</span>
                    </TableCell>
                    <TableCell className="text-[12px] text-muted-foreground py-1.5 px-3 text-right tabular-nums">
                      {item.maxStock} {item.unit}
                    </TableCell>
                    <TableCell className="py-1.5 px-3">
                      <div className="flex items-center gap-2">
                        <Progress value={pct} className={`h-1.5 flex-1 bg-muted ${barColor}`} />
                        <span className="text-[10px] text-muted-foreground tabular-nums w-7 text-right">{Math.round(pct)}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-[12px] text-muted-foreground py-1.5 px-3 text-right tabular-nums">${item.costPerUnit.toFixed(2)}</TableCell>
                    <TableCell className="text-[12px] font-medium text-foreground py-1.5 px-3 text-right tabular-nums">${(item.stock * item.costPerUnit).toFixed(0)}</TableCell>
                    <TableCell className="py-1.5 px-3">
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-[11px] text-muted-foreground py-1.5 px-3">{item.lastRestocked}</TableCell>
                    <TableCell className="py-1.5 px-3">
                      {item.status !== "Normal" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] font-medium text-primary hover:text-primary hover:bg-primary/5 gap-1"
                          onClick={() => restockItem(item.id, Math.ceil(item.maxStock * 0.5))}
                        >
                          <RotateCcw className="h-2.5 w-2.5" />
                          Restock
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Normal: "bg-success/10 text-success",
    Low: "bg-chart-3/10 text-chart-3",
    Critical: "bg-destructive/10 text-destructive",
  }
  return (
    <Badge variant="outline" className={`h-[18px] rounded-[3px] px-1.5 text-[10px] font-semibold border-0 hover:bg-transparent ${map[status] || ""}`}>
      {status}
    </Badge>
  )
}
