"use client"

import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Monitor,
  ClipboardList,
  Package,
  Users,
  UserCog,
  BarChart3,
  Settings,
  Coffee,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useDerivedStats } from "@/lib/store"

const mainNav = [
  { label: "Dashboard", icon: LayoutDashboard, href: "dashboard" },
  { label: "POS Terminal", icon: Monitor, href: "pos" },
  { label: "Orders", icon: ClipboardList, href: "orders" },
  { label: "Inventory", icon: Package, href: "inventory" },
]

const secondaryNav = [
  { label: "Customers", icon: Users, href: "customers" },
  { label: "Staff", icon: UserCog, href: "staff" },
  { label: "Reports", icon: BarChart3, href: "reports" },
]

export function AppSidebar({
  currentPage,
  onNavigate,
  collapsed,
  onToggle,
}: {
  currentPage: string
  onNavigate: (page: string) => void
  collapsed: boolean
  onToggle: () => void
}) {
  const stats = useDerivedStats()

  const renderItem = (
    item: { label: string; icon: typeof LayoutDashboard; href: string },
  ) => {
    const isActive = currentPage === item.href
    const showBadge = item.href === "orders" && (stats.preparing + stats.ready) > 0

    const btn = (
      <button
        type="button"
        key={item.href}
        onClick={() => onNavigate(item.href)}
        className={cn(
          "flex w-full items-center gap-2 rounded-md px-2.5 py-[6px] text-[13px] font-medium transition-colors",
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
          collapsed && "justify-center px-0"
        )}
      >
        <item.icon className={cn("h-[15px] w-[15px] shrink-0", isActive && "text-sidebar-primary")} />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">{item.label}</span>
            {showBadge && (
              <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sidebar-primary px-1 text-[10px] font-semibold text-sidebar-primary-foreground">
                {stats.preparing + stats.ready}
              </span>
            )}
          </>
        )}
      </button>
    )

    if (collapsed) {
      return (
        <Tooltip key={item.href}>
          <TooltipTrigger asChild>{btn}</TooltipTrigger>
          <TooltipContent side="right" className="text-xs font-medium">
            {item.label}
            {showBadge && ` (${stats.preparing + stats.ready})`}
          </TooltipContent>
        </Tooltip>
      )
    }
    return btn
  }

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-all duration-200",
          collapsed ? "w-[52px]" : "w-[200px]"
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            "flex h-[46px] shrink-0 items-center border-b border-sidebar-border px-3",
            collapsed ? "justify-center" : "gap-2"
          )}
        >
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sidebar-primary">
            <Coffee className="h-3 w-3 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <span className="text-[13px] font-semibold text-sidebar-accent-foreground tracking-tight">
              Brew & Byte
            </span>
          )}
        </div>

        {/* Main Nav */}
        <nav className="flex flex-1 flex-col px-2 pt-2.5">
          {!collapsed && (
            <span className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
              Main
            </span>
          )}
          <div className="flex flex-col gap-px">
            {mainNav.map(renderItem)}
          </div>

          <div className="my-2.5 h-px bg-sidebar-border" />

          {!collapsed && (
            <span className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
              Manage
            </span>
          )}
          <div className="flex flex-col gap-px">
            {secondaryNav.map(renderItem)}
          </div>

          <div className="mt-auto" />
        </nav>

        {/* Footer */}
        <div className="flex flex-col gap-px border-t border-sidebar-border px-2 py-1.5">
          {renderItem({ label: "Settings", icon: Settings, href: "settings" })}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="h-7 w-full justify-center text-sidebar-foreground/40 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  )
}
