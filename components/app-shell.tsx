"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { DashboardPage } from "@/components/pages/dashboard-page"
import { PosPage } from "@/components/pages/pos-page"
import { OrdersPage } from "@/components/pages/orders-page"
import { InventoryPage } from "@/components/pages/inventory-page"
import { PlaceholderPage } from "@/components/pages/placeholder-page"

const pageTitles: Record<string, string> = {
  customers: "Customers",
  staff: "Staff Management",
  reports: "Reports",
  settings: "Settings",
}

export default function AppShell() {
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage onNavigate={setCurrentPage} />
      case "pos":
        return <PosPage />
      case "orders":
        return <OrdersPage />
      case "inventory":
        return <InventoryPage />
      default:
        return <PlaceholderPage title={pageTitles[currentPage] || "Page"} />
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AppHeader />
        <main className="flex-1 overflow-auto">{renderPage()}</main>
      </div>
    </div>
  )
}
