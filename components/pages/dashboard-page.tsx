"use client"

import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  CreditCard,
  Banknote,
  Smartphone,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from "recharts"
import {
  useStore,
  useDerivedStats,
  useBestSellers,
} from "@/lib/store"
import type { Order } from "@/lib/store"

export function DashboardPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const { orders, inventory, hourlySales } = useStore()
  const stats = useDerivedStats()
  const bestSellers = useBestSellers()

  const lowStockCount = inventory.filter(
    (i) => i.status === "Critical" || i.status === "Low"
  ).length

  const recentOrders = orders.slice(0, 10)
  const paymentBreakdown = getPaymentBreakdown(orders)

  const statCards = [
    {
      title: "Today's Revenue",
      value: `$${stats.revenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
      change: "+12.5%",
      icon: DollarSign,
      color: "text-primary",
      bg: "bg-primary/8",
    },
    {
      title: "Total Orders",
      value: stats.orderCount.toString(),
      change: "+8.2%",
      icon: ShoppingCart,
      color: "text-chart-2",
      bg: "bg-chart-2/8",
    },
    {
      title: "Avg Order Value",
      value: `$${stats.avgValue.toFixed(2)}`,
      change: "+3.1%",
      icon: TrendingUp,
      color: "text-chart-3",
      bg: "bg-chart-3/8",
    },
    {
      title: "Low Stock Items",
      value: lowStockCount.toString(),
      change: `${inventory.filter(i => i.status === 'Critical').length} critical`,
      icon: AlertTriangle,
      color: "text-destructive",
      bg: "bg-destructive/8",
      isWarning: true,
    },
  ]

  return (
    <div className="p-4 lg:p-5">
      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card key={card.title} className="border border-border shadow-none">
            <CardContent className="p-3.5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{card.title}</p>
                  <p className="mt-1 text-[20px] font-semibold text-foreground leading-none tabular-nums">
                    {card.value}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1">
                    {!card.isWarning && <ArrowUpRight className="h-3 w-3 text-success" />}
                    <span className={`text-[11px] font-medium ${card.isWarning ? "text-destructive" : "text-success"}`}>
                      {card.change}
                    </span>
                  </div>
                </div>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.bg}`}>
                  <card.icon className={`h-4 w-4 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row */}
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        {/* Revenue area chart */}
        <Card className="border border-border shadow-none lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between px-4 py-3 pb-0">
            <CardTitle className="text-[13px] font-semibold">Hourly Revenue</CardTitle>
            <span className="text-[11px] text-muted-foreground">Today</span>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-1">
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlySales}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(228 72% 59%)" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="hsl(228 72% 59%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
                  <XAxis dataKey="hour" fontSize={10} tickLine={false} axisLine={false} stroke="hsl(220 9% 46%)" dy={4} />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="hsl(220 9% 46%)" tickFormatter={(v) => `$${v}`} width={40} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "hsl(0 0% 100%)", border: "1px solid hsl(220 13% 91%)", borderRadius: "6px", fontSize: "11px", padding: "6px 10px" }}
                    formatter={(value: number) => [`$${value}`, "Revenue"]}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(228 72% 59%)" strokeWidth={1.5} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top sellers + Payment mix stacked */}
        <div className="flex flex-col gap-3">
          <Card className="flex-1 border border-border shadow-none">
            <CardHeader className="flex flex-row items-center justify-between px-4 py-3 pb-0">
              <CardTitle className="text-[13px] font-semibold">Top Sellers</CardTitle>
              <span className="text-[11px] text-muted-foreground">{bestSellers.length} items</span>
            </CardHeader>
            <CardContent className="px-4 pb-3 pt-2">
              <div className="flex flex-col gap-1.5">
                {bestSellers.slice(0, 5).map((item, i) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded text-[10px] font-semibold bg-muted text-muted-foreground">
                      {i + 1}
                    </span>
                    <span className="flex-1 truncate text-[12px] text-foreground">{item.name}</span>
                    <span className="text-[10px] text-muted-foreground tabular-nums">{item.sold}</span>
                    <span className="text-[12px] font-semibold text-foreground tabular-nums w-12 text-right">
                      ${item.revenue.toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardHeader className="px-4 py-3 pb-0">
              <CardTitle className="text-[13px] font-semibold">Payment Mix</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3 pt-2">
              <div className="flex items-center gap-2">
                {paymentBreakdown.map((p) => (
                  <div key={p.method} className="flex flex-1 flex-col items-center gap-0.5 rounded-md bg-muted/60 py-2">
                    <p.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-[14px] font-semibold text-foreground tabular-nums">{p.pct}%</span>
                    <span className="text-[9px] text-muted-foreground uppercase tracking-wide">{p.method}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom row: Orders per hour + Recent orders */}
      <div className="mt-3 grid gap-3 lg:grid-cols-5">
        <Card className="border border-border shadow-none lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between px-4 py-3 pb-0">
            <CardTitle className="text-[13px] font-semibold">Orders per Hour</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-1">
            <div className="h-[160px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" vertical={false} />
                  <XAxis dataKey="hour" fontSize={10} tickLine={false} axisLine={false} stroke="hsl(220 9% 46%)" dy={4} />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="hsl(220 9% 46%)" width={24} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: "hsl(0 0% 100%)", border: "1px solid hsl(220 13% 91%)", borderRadius: "6px", fontSize: "11px", padding: "6px 10px" }}
                  />
                  <Bar dataKey="orders" fill="hsl(228 72% 59%)" radius={[3, 3, 0, 0]} maxBarSize={24} opacity={0.8} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border shadow-none lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between px-4 py-3 pb-0">
            <CardTitle className="text-[13px] font-semibold">Recent Orders</CardTitle>
            <Button variant="ghost" size="sm" className="h-6 text-[11px] text-primary hover:text-primary px-2" onClick={() => onNavigate("orders")}>
              View all
            </Button>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-1">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b border-border">
                  <TableHead className="text-[10px] font-medium text-muted-foreground h-7 px-2 uppercase tracking-wide">Order</TableHead>
                  <TableHead className="text-[10px] font-medium text-muted-foreground h-7 px-2 uppercase tracking-wide">Customer</TableHead>
                  <TableHead className="text-[10px] font-medium text-muted-foreground h-7 px-2 text-right uppercase tracking-wide">Items</TableHead>
                  <TableHead className="text-[10px] font-medium text-muted-foreground h-7 px-2 text-right uppercase tracking-wide">Total</TableHead>
                  <TableHead className="text-[10px] font-medium text-muted-foreground h-7 px-2 uppercase tracking-wide">Status</TableHead>
                  <TableHead className="text-[10px] font-medium text-muted-foreground h-7 px-2 text-right uppercase tracking-wide">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id} className="border-b border-border/50 hover:bg-muted/30">
                    <TableCell className="text-[12px] font-medium text-foreground py-1.5 px-2">{order.id}</TableCell>
                    <TableCell className="text-[12px] text-foreground py-1.5 px-2">{order.customer}</TableCell>
                    <TableCell className="text-[12px] text-muted-foreground py-1.5 px-2 text-right tabular-nums">{order.itemCount}</TableCell>
                    <TableCell className="text-[12px] font-medium text-foreground py-1.5 px-2 text-right tabular-nums">${order.total.toFixed(2)}</TableCell>
                    <TableCell className="py-1.5 px-2">
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-[11px] text-muted-foreground py-1.5 px-2 text-right">
                      <span className="flex items-center justify-end gap-1">
                        <Clock className="h-2.5 w-2.5" />
                        {order.time}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Active orders strip */}
      {(stats.preparing > 0 || stats.ready > 0) && (
        <div className="mt-3">
          <Card className="border border-border shadow-none">
            <CardHeader className="flex flex-row items-center justify-between px-4 py-3 pb-0">
              <CardTitle className="text-[13px] font-semibold">Active Orders</CardTitle>
              <Badge className="h-[18px] rounded-[3px] bg-primary/10 px-1.5 text-[10px] font-semibold text-primary border-0 hover:bg-primary/10">
                {stats.preparing + stats.ready} in progress
              </Badge>
            </CardHeader>
            <CardContent className="px-4 pb-3 pt-2">
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {orders
                  .filter((o) => o.status === "Preparing" || o.status === "Ready")
                  .slice(0, 4)
                  .map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between rounded-md border border-border bg-muted/30 p-2.5"
                    >
                      <div>
                        <p className="text-[12px] font-semibold text-foreground">{order.id}</p>
                        <p className="text-[10px] text-muted-foreground">{order.customer} &middot; {order.itemCount} items</p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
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

function getPaymentBreakdown(orders: Order[]) {
  const valid = orders.filter((o) => o.status !== "Cancelled")
  const total = valid.length || 1
  const counts = { card: 0, cash: 0, mobile: 0 }
  for (const o of valid) {
    if (o.paymentMethod in counts) counts[o.paymentMethod as keyof typeof counts]++
  }
  return [
    { method: "card", pct: Math.round((counts.card / total) * 100), icon: CreditCard },
    { method: "cash", pct: Math.round((counts.cash / total) * 100), icon: Banknote },
    { method: "mobile", pct: Math.round((counts.mobile / total) * 100), icon: Smartphone },
  ]
}
