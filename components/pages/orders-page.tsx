"use client"

import { useState, Fragment } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useStore, updateOrderStatus } from "@/lib/store"
import type { Order } from "@/lib/store"
import { Clock, CreditCard, Banknote, Smartphone, ChevronDown, ChevronUp, ArrowUpDown } from "lucide-react"

const statusFilters = ["All", "Preparing", "Ready", "Completed", "Cancelled"]

const paymentIcons: Record<string, typeof CreditCard> = {
  card: CreditCard,
  cash: Banknote,
  mobile: Smartphone,
}

export function OrdersPage() {
  const { orders } = useStore()
  const [statusFilter, setStatusFilter] = useState("All")
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)

  const filtered = statusFilter === "All"
    ? orders
    : orders.filter((o) => o.status === statusFilter)

  const statusCounts = {
    all: orders.length,
    preparing: orders.filter(o => o.status === "Preparing").length,
    ready: orders.filter(o => o.status === "Ready").length,
    completed: orders.filter(o => o.status === "Completed").length,
    cancelled: orders.filter(o => o.status === "Cancelled").length,
  }

  return (
    <div className="p-4 lg:p-5">
      {/* Stats row */}
      <div className="flex items-center gap-2 mb-3">
        {[
          { label: "All", count: statusCounts.all, key: "All" },
          { label: "Preparing", count: statusCounts.preparing, key: "Preparing" },
          { label: "Ready", count: statusCounts.ready, key: "Ready" },
          { label: "Completed", count: statusCounts.completed, key: "Completed" },
          { label: "Cancelled", count: statusCounts.cancelled, key: "Cancelled" },
        ].map(tab => (
          <button
            type="button"
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
              statusFilter === tab.key
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            <span className={`text-[10px] tabular-nums ${statusFilter === tab.key ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <Card className="border border-border shadow-none">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b border-border">
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide w-8" />
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide">Order</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide">Customer</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 text-right uppercase tracking-wide">Items</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 text-right uppercase tracking-wide">Total</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide">Payment</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide">Status</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 text-right uppercase tracking-wide">Time</TableHead>
                <TableHead className="text-[10px] font-medium text-muted-foreground h-8 px-3 uppercase tracking-wide w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((order) => {
                const PayIcon = paymentIcons[order.paymentMethod] || CreditCard
                const isExpanded = expandedOrder === order.id
                return (
                  <Fragment key={order.id}>
                    <TableRow className="border-b border-border/50 hover:bg-muted/30 cursor-pointer" onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
                      <TableCell className="py-1.5 px-3">
                        {isExpanded ? <ChevronUp className="h-3 w-3 text-muted-foreground" /> : <ChevronDown className="h-3 w-3 text-muted-foreground" />}
                      </TableCell>
                      <TableCell className="text-[12px] font-semibold text-foreground py-1.5 px-3">{order.id}</TableCell>
                      <TableCell className="text-[12px] text-foreground py-1.5 px-3">{order.customer}</TableCell>
                      <TableCell className="text-[12px] text-muted-foreground py-1.5 px-3 text-right tabular-nums">{order.itemCount}</TableCell>
                      <TableCell className="text-[12px] font-semibold text-foreground py-1.5 px-3 text-right tabular-nums">${order.total.toFixed(2)}</TableCell>
                      <TableCell className="py-1.5 px-3">
                        <div className="flex items-center gap-1">
                          <PayIcon className="h-3 w-3 text-muted-foreground" />
                          <span className="text-[11px] text-muted-foreground capitalize">{order.paymentMethod}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-1.5 px-3">
                        <StatusBadge status={order.status} />
                      </TableCell>
                      <TableCell className="text-[11px] text-muted-foreground py-1.5 px-3 text-right">
                        <span className="flex items-center justify-end gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {order.time}
                        </span>
                      </TableCell>
                      <TableCell className="py-1.5 px-3" onClick={e => e.stopPropagation()}>
                        <OrderActions order={order} />
                      </TableCell>
                    </TableRow>
                    {isExpanded && (
                      <TableRow key={`${order.id}-detail`} className="border-b border-border/50 bg-muted/20">
                        <TableCell colSpan={9} className="p-0">
                          <div className="px-10 py-2">
                            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">Order Items</p>
                            <div className="flex flex-col gap-0.5">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between text-[12px]">
                                  <span className="text-foreground">{item.quantity}x {item.name}</span>
                                  <span className="text-muted-foreground tabular-nums">${(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                )
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="h-20 text-center text-[12px] text-muted-foreground">
                    No orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function OrderActions({ order }: { order: Order }) {
  if (order.status === "Completed" || order.status === "Cancelled") return null

  const nextStatus = order.status === "Preparing" ? "Ready" : "Completed"
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        className="h-6 px-2 text-[10px] font-medium text-primary hover:text-primary hover:bg-primary/5"
        onClick={() => updateOrderStatus(order.id, nextStatus)}
      >
        {nextStatus === "Ready" ? "Mark Ready" : "Complete"}
      </Button>
      {order.status === "Preparing" && (
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-[10px] font-medium text-destructive hover:text-destructive hover:bg-destructive/5"
          onClick={() => updateOrderStatus(order.id, "Cancelled")}
        >
          Cancel
        </Button>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Completed: "bg-success/10 text-success",
    Preparing: "bg-chart-3/10 text-chart-3",
    Ready: "bg-primary/10 text-primary",
    Cancelled: "bg-destructive/10 text-destructive",
  }
  return (
    <Badge variant="outline" className={`h-[18px] rounded-[3px] px-1.5 text-[10px] font-semibold border-0 hover:bg-transparent ${map[status] || ""}`}>
      {status}
    </Badge>
  )
}
