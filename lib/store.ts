"use client"

import { useSyncExternalStore, useCallback } from "react"

// ─── Types ──────────────────────────────────────────────────────

export type MenuItem = {
  id: string
  name: string
  price: number
  category: string
  shortName?: string
}

export type OrderItem = {
  menuItemId: string
  name: string
  price: number
  quantity: number
}

export type Order = {
  id: string
  customer: string
  items: OrderItem[]
  itemCount: number
  total: number
  status: "Completed" | "Preparing" | "Ready" | "Cancelled"
  time: string
  paymentMethod: "cash" | "card" | "mobile"
}

export type InventoryItem = {
  id: string
  name: string
  stock: number
  maxStock: number
  unit: string
  costPerUnit: number
  status: "Normal" | "Low" | "Critical"
  lastRestocked: string
}

export type HourlySale = {
  hour: string
  revenue: number
  orders: number
}

// ─── Seed Data ──────────────────────────────────────────────────

export const menuItems: MenuItem[] = [
  { id: "m1", name: "Espresso", price: 3.50, category: "Coffee" },
  { id: "m2", name: "Cappuccino", price: 4.50, category: "Coffee" },
  { id: "m3", name: "Latte", price: 5.00, category: "Coffee" },
  { id: "m4", name: "Americano", price: 3.00, category: "Coffee" },
  { id: "m5", name: "Flat White", price: 4.75, category: "Coffee" },
  { id: "m6", name: "Cold Brew", price: 4.00, category: "Coffee" },
  { id: "m7", name: "Macchiato", price: 3.75, category: "Coffee" },
  { id: "m8", name: "Green Tea", price: 3.00, category: "Tea" },
  { id: "m9", name: "Chai Latte", price: 4.50, category: "Tea" },
  { id: "m10", name: "Matcha Latte", price: 5.50, category: "Tea" },
  { id: "m11", name: "Earl Grey", price: 3.00, category: "Tea" },
  { id: "m12", name: "Croissant", price: 3.50, category: "Food" },
  { id: "m13", name: "Avocado Toast", price: 8.00, category: "Food" },
  { id: "m14", name: "Club Sandwich", price: 9.50, category: "Food" },
  { id: "m15", name: "Caesar Salad", price: 7.50, category: "Food" },
  { id: "m16", name: "Bagel & Cream Cheese", price: 4.50, category: "Food" },
  { id: "m17", name: "Cheesecake", price: 6.00, category: "Desserts" },
  { id: "m18", name: "Brownie", price: 4.00, category: "Desserts" },
  { id: "m19", name: "Tiramisu", price: 7.00, category: "Desserts" },
  { id: "m20", name: "Mango Smoothie", price: 5.50, category: "Drinks" },
  { id: "m21", name: "Iced Lemonade", price: 4.00, category: "Drinks" },
  { id: "m22", name: "Berry Smoothie", price: 6.00, category: "Drinks" },
  { id: "m23", name: "Orange Juice", price: 4.50, category: "Drinks" },
  { id: "m24", name: "Sparkling Water", price: 2.50, category: "Drinks" },
]

export const categories = ["All", "Coffee", "Tea", "Food", "Desserts", "Drinks"]

const customerNames = [
  "Alice J.", "Bob S.", "Carol W.", "David B.", "Eva M.", "Frank D.",
  "Grace L.", "Henry W.", "Iris C.", "Jack T.", "Karen P.", "Leo R.",
  "Mia K.", "Noah F.", "Olivia G.", "Pete H.", "Quinn A.", "Ruby N.",
]

const seedOrders: Order[] = [
  { id: "ORD-1001", customer: "Alice J.", items: [{ menuItemId: "m2", name: "Cappuccino", price: 4.50, quantity: 2 }, { menuItemId: "m12", name: "Croissant", price: 3.50, quantity: 1 }], itemCount: 3, total: 13.49, status: "Completed", time: "8:15 AM", paymentMethod: "card" },
  { id: "ORD-1002", customer: "Bob S.", items: [{ menuItemId: "m3", name: "Latte", price: 5.00, quantity: 1 }, { menuItemId: "m13", name: "Avocado Toast", price: 8.00, quantity: 1 }], itemCount: 2, total: 14.11, status: "Completed", time: "8:32 AM", paymentMethod: "card" },
  { id: "ORD-1003", customer: "Carol W.", items: [{ menuItemId: "m1", name: "Espresso", price: 3.50, quantity: 2 }, { menuItemId: "m17", name: "Cheesecake", price: 6.00, quantity: 1 }, { menuItemId: "m20", name: "Mango Smoothie", price: 5.50, quantity: 2 }], itemCount: 5, total: 25.92, status: "Completed", time: "9:05 AM", paymentMethod: "cash" },
  { id: "ORD-1004", customer: "David B.", items: [{ menuItemId: "m5", name: "Flat White", price: 4.75, quantity: 1 }], itemCount: 1, total: 5.15, status: "Completed", time: "9:18 AM", paymentMethod: "mobile" },
  { id: "ORD-1005", customer: "Eva M.", items: [{ menuItemId: "m9", name: "Chai Latte", price: 4.50, quantity: 1 }, { menuItemId: "m14", name: "Club Sandwich", price: 9.50, quantity: 1 }, { menuItemId: "m18", name: "Brownie", price: 4.00, quantity: 2 }], itemCount: 4, total: 23.87, status: "Preparing", time: "9:45 AM", paymentMethod: "card" },
  { id: "ORD-1006", customer: "Frank D.", items: [{ menuItemId: "m6", name: "Cold Brew", price: 4.00, quantity: 2 }], itemCount: 2, total: 8.68, status: "Cancelled", time: "10:02 AM", paymentMethod: "cash" },
  { id: "ORD-1007", customer: "Grace L.", items: [{ menuItemId: "m10", name: "Matcha Latte", price: 5.50, quantity: 1 }, { menuItemId: "m15", name: "Caesar Salad", price: 7.50, quantity: 1 }], itemCount: 2, total: 14.11, status: "Completed", time: "10:20 AM", paymentMethod: "card" },
  { id: "ORD-1008", customer: "Henry W.", items: [{ menuItemId: "m2", name: "Cappuccino", price: 4.50, quantity: 3 }, { menuItemId: "m12", name: "Croissant", price: 3.50, quantity: 3 }], itemCount: 6, total: 26.01, status: "Ready", time: "10:45 AM", paymentMethod: "card" },
  { id: "ORD-1009", customer: "Iris C.", items: [{ menuItemId: "m4", name: "Americano", price: 3.00, quantity: 2 }, { menuItemId: "m16", name: "Bagel & Cream Cheese", price: 4.50, quantity: 1 }], itemCount: 3, total: 11.39, status: "Completed", time: "11:10 AM", paymentMethod: "mobile" },
  { id: "ORD-1010", customer: "Jack T.", items: [{ menuItemId: "m7", name: "Macchiato", price: 3.75, quantity: 1 }, { menuItemId: "m19", name: "Tiramisu", price: 7.00, quantity: 1 }], itemCount: 2, total: 11.66, status: "Preparing", time: "11:30 AM", paymentMethod: "card" },
  { id: "ORD-1011", customer: "Karen P.", items: [{ menuItemId: "m22", name: "Berry Smoothie", price: 6.00, quantity: 2 }, { menuItemId: "m13", name: "Avocado Toast", price: 8.00, quantity: 1 }], itemCount: 3, total: 21.70, status: "Completed", time: "11:50 AM", paymentMethod: "card" },
  { id: "ORD-1012", customer: "Leo R.", items: [{ menuItemId: "m3", name: "Latte", price: 5.00, quantity: 1 }], itemCount: 1, total: 5.43, status: "Completed", time: "12:05 PM", paymentMethod: "cash" },
]

const seedInventory: InventoryItem[] = [
  { id: "i1", name: "Coffee Beans (Arabica)", stock: 25, maxStock: 50, unit: "kg", costPerUnit: 18.50, status: "Normal", lastRestocked: "Feb 5" },
  { id: "i2", name: "Coffee Beans (Robusta)", stock: 12, maxStock: 30, unit: "kg", costPerUnit: 12.00, status: "Low", lastRestocked: "Feb 3" },
  { id: "i3", name: "Whole Milk", stock: 8, maxStock: 40, unit: "L", costPerUnit: 1.80, status: "Low", lastRestocked: "Feb 6" },
  { id: "i4", name: "Oat Milk", stock: 3, maxStock: 20, unit: "L", costPerUnit: 3.20, status: "Critical", lastRestocked: "Feb 2" },
  { id: "i5", name: "Sugar (White)", stock: 15, maxStock: 25, unit: "kg", costPerUnit: 1.50, status: "Normal", lastRestocked: "Feb 4" },
  { id: "i6", name: "Green Tea Leaves", stock: 5, maxStock: 15, unit: "kg", costPerUnit: 22.00, status: "Low", lastRestocked: "Jan 30" },
  { id: "i7", name: "Matcha Powder", stock: 1, maxStock: 10, unit: "kg", costPerUnit: 45.00, status: "Critical", lastRestocked: "Jan 28" },
  { id: "i8", name: "All-Purpose Flour", stock: 20, maxStock: 30, unit: "kg", costPerUnit: 1.20, status: "Normal", lastRestocked: "Feb 5" },
  { id: "i9", name: "Butter (Unsalted)", stock: 6, maxStock: 15, unit: "kg", costPerUnit: 8.50, status: "Low", lastRestocked: "Feb 4" },
  { id: "i10", name: "Cocoa Powder", stock: 10, maxStock: 15, unit: "kg", costPerUnit: 12.00, status: "Normal", lastRestocked: "Feb 1" },
  { id: "i11", name: "Vanilla Extract", stock: 2, maxStock: 12, unit: "btl", costPerUnit: 9.50, status: "Critical", lastRestocked: "Jan 25" },
  { id: "i12", name: "Cream Cheese", stock: 4, maxStock: 12, unit: "kg", costPerUnit: 7.00, status: "Low", lastRestocked: "Feb 3" },
  { id: "i13", name: "Lemons", stock: 30, maxStock: 50, unit: "pcs", costPerUnit: 0.40, status: "Normal", lastRestocked: "Feb 6" },
  { id: "i14", name: "Avocados", stock: 8, maxStock: 25, unit: "pcs", costPerUnit: 1.80, status: "Low", lastRestocked: "Feb 6" },
  { id: "i15", name: "Sandwich Bread", stock: 18, maxStock: 30, unit: "loaves", costPerUnit: 3.50, status: "Normal", lastRestocked: "Feb 7" },
]

const seedHourlySales: HourlySale[] = [
  { hour: "7 AM", revenue: 145, orders: 8 },
  { hour: "8 AM", revenue: 320, orders: 18 },
  { hour: "9 AM", revenue: 480, orders: 26 },
  { hour: "10 AM", revenue: 390, orders: 22 },
  { hour: "11 AM", revenue: 510, orders: 28 },
  { hour: "12 PM", revenue: 620, orders: 35 },
  { hour: "1 PM", revenue: 440, orders: 24 },
  { hour: "2 PM", revenue: 280, orders: 15 },
  { hour: "3 PM", revenue: 350, orders: 19 },
  { hour: "4 PM", revenue: 220, orders: 12 },
]

// ─── Store ──────────────────────────────────────────────────────

type StoreState = {
  orders: Order[]
  inventory: InventoryItem[]
  hourlySales: HourlySale[]
  nextOrderNum: number
}

let state: StoreState = {
  orders: seedOrders,
  inventory: seedInventory,
  hourlySales: seedHourlySales,
  nextOrderNum: 1013,
}

const listeners = new Set<() => void>()

function emit() {
  state = { ...state }
  for (const l of listeners) l()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

function getSnapshot(): StoreState {
  return state
}

// ─── Actions ────────────────────────────────────────────────────

function formatTime(): string {
  const now = new Date()
  let h = now.getHours()
  const m = now.getMinutes().toString().padStart(2, "0")
  const ampm = h >= 12 ? "PM" : "AM"
  h = h % 12 || 12
  return `${h}:${m} ${ampm}`
}

function pickCustomerName(): string {
  return customerNames[Math.floor(Math.random() * customerNames.length)]
}

export function placeOrder(
  items: OrderItem[],
  paymentMethod: "cash" | "card" | "mobile",
  customer?: string
): Order {
  const itemCount = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const tax = subtotal * 0.085
  const total = Math.round((subtotal + tax) * 100) / 100
  const order: Order = {
    id: `ORD-${state.nextOrderNum}`,
    customer: customer || pickCustomerName(),
    items,
    itemCount,
    total,
    status: "Preparing",
    time: formatTime(),
    paymentMethod,
  }
  state = {
    ...state,
    orders: [order, ...state.orders],
    nextOrderNum: state.nextOrderNum + 1,
  }
  emit()

  // Auto-transition: Preparing -> Ready after 4s, Ready -> Completed after 4s
  setTimeout(() => {
    updateOrderStatus(order.id, "Ready")
    setTimeout(() => {
      updateOrderStatus(order.id, "Completed")
    }, 4000)
  }, 4000)

  return order
}

export function updateOrderStatus(orderId: string, newStatus: Order["status"]) {
  state = {
    ...state,
    orders: state.orders.map((o) =>
      o.id === orderId ? { ...o, status: newStatus } : o
    ),
  }
  emit()
}

export function restockItem(itemId: string, amount: number) {
  state = {
    ...state,
    inventory: state.inventory.map((item) => {
      if (item.id !== itemId) return item
      const newStock = Math.min(item.stock + amount, item.maxStock)
      const pct = newStock / item.maxStock
      const newStatus: InventoryItem["status"] =
        pct <= 0.15 ? "Critical" : pct <= 0.35 ? "Low" : "Normal"
      return { ...item, stock: newStock, status: newStatus, lastRestocked: "Just now" }
    }),
  }
  emit()
}

// ─── Hooks ──────────────────────────────────────────────────────

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useDerivedStats() {
  const { orders } = useStore()
  return useCallback(() => {
    const completed = orders.filter((o) => o.status !== "Cancelled")
    const revenue = completed.reduce((s, o) => s + o.total, 0)
    const count = completed.length
    const avgValue = count > 0 ? revenue / count : 0
    const preparing = orders.filter((o) => o.status === "Preparing").length
    const ready = orders.filter((o) => o.status === "Ready").length
    return { revenue, orderCount: count, avgValue, preparing, ready, totalOrders: orders.length }
  }, [orders])()
}

export function useBestSellers() {
  const { orders } = useStore()
  return useCallback(() => {
    const map = new Map<string, { name: string; sold: number; revenue: number }>()
    for (const order of orders) {
      if (order.status === "Cancelled") continue
      for (const item of order.items) {
        const existing = map.get(item.menuItemId)
        if (existing) {
          existing.sold += item.quantity
          existing.revenue += item.price * item.quantity
        } else {
          map.set(item.menuItemId, {
            name: item.name,
            sold: item.quantity,
            revenue: item.price * item.quantity,
          })
        }
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)
  }, [orders])()
}
