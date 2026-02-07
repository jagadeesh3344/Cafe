"use client"

import { useState, useMemo } from "react"
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, Check } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { menuItems, categories, placeOrder, useStore } from "@/lib/store"

type CartItem = { menuItemId: string; name: string; price: number; quantity: number }

export function PosPage() {
  const [activeCategory, setActiveCategory] = useState("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedPayment, setSelectedPayment] = useState<"cash" | "card" | "mobile" | null>(null)
  const [lastOrder, setLastOrder] = useState<string | null>(null)
  const { orders } = useStore()

  const activeOrders = orders.filter(o => o.status === "Preparing" || o.status === "Ready")

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCategory = activeCategory === "All" || item.category === activeCategory
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, searchQuery])

  const addToCart = (item: typeof menuItems[0]) => {
    setCart((prev) => {
      const existing = prev.find((ci) => ci.menuItemId === item.id)
      if (existing) {
        return prev.map((ci) =>
          ci.menuItemId === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        )
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }]
    })
  }

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) => ci.menuItemId === id ? { ...ci, quantity: ci.quantity + delta } : ci)
        .filter((ci) => ci.quantity > 0)
    )
  }

  const removeItem = (id: string) => setCart((prev) => prev.filter((ci) => ci.menuItemId !== id))

  const subtotal = cart.reduce((s, ci) => s + ci.price * ci.quantity, 0)
  const tax = subtotal * 0.085
  const total = subtotal + tax
  const itemCount = cart.reduce((s, ci) => s + ci.quantity, 0)

  const handlePlace = () => {
    if (cart.length === 0 || !selectedPayment) return
    const order = placeOrder(cart, selectedPayment)
    setLastOrder(order.id)
    setCart([])
    setSelectedPayment(null)
    setTimeout(() => setLastOrder(null), 3000)
  }

  const paymentMethods = [
    { key: "card" as const, label: "Card", icon: CreditCard },
    { key: "cash" as const, label: "Cash", icon: Banknote },
    { key: "mobile" as const, label: "Mobile", icon: Smartphone },
  ]

  return (
    <div className="flex h-[calc(100vh-46px)]">
      {/* Left: menu grid */}
      <div className="flex flex-1 flex-col overflow-hidden border-r border-border">
        {/* Category bar + search */}
        <div className="flex items-center gap-2 border-b border-border bg-card px-4 py-2">
          <div className="relative flex-1 max-w-[240px]">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-7 bg-muted/50 border-0 pl-8 text-[12px] placeholder:text-muted-foreground/60 focus-visible:ring-1"
            />
          </div>
          <div className="flex items-center gap-1">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <ScrollArea className="flex-1 bg-background">
          <div className="grid grid-cols-3 gap-2 p-3 sm:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filteredItems.map((item) => {
              const inCart = cart.find(ci => ci.menuItemId === item.id)
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => addToCart(item)}
                  className="group relative flex flex-col rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-primary/30 hover:shadow-sm"
                >
                  {inCart && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {inCart.quantity}
                    </span>
                  )}
                  <span className="text-[10px] font-medium text-muted-foreground">{item.category}</span>
                  <span className="mt-0.5 text-[12px] font-semibold text-foreground leading-tight">{item.name}</span>
                  <span className="mt-auto pt-1.5 text-[13px] font-bold text-primary tabular-nums">${item.price.toFixed(2)}</span>
                </button>
              )
            })}
          </div>
        </ScrollArea>

        {/* Active orders ticker */}
        {activeOrders.length > 0 && (
          <div className="flex items-center gap-2 border-t border-border bg-card px-4 py-2 overflow-x-auto">
            <span className="shrink-0 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Active:</span>
            {activeOrders.slice(0, 6).map(o => (
              <div key={o.id} className="flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-1">
                <span className="text-[11px] font-medium text-foreground">{o.id}</span>
                <Badge variant="outline" className={`h-[16px] rounded-[3px] px-1 text-[9px] font-semibold border-0 ${
                  o.status === "Preparing" ? "bg-chart-3/10 text-chart-3" : "bg-primary/10 text-primary"
                }`}>{o.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right: cart */}
      <div className="flex w-[320px] flex-col bg-card">
        {/* Cart header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <div className="flex items-center gap-2">
            <h3 className="text-[13px] font-semibold text-foreground">Current Order</h3>
            {itemCount > 0 && (
              <Badge className="h-[18px] rounded-[3px] bg-primary/10 px-1.5 text-[10px] font-semibold text-primary border-0 hover:bg-primary/10">
                {itemCount}
              </Badge>
            )}
          </div>
          {cart.length > 0 && (
            <button type="button" onClick={() => setCart([])} className="text-[11px] font-medium text-destructive hover:underline">
              Clear
            </button>
          )}
        </div>

        {/* Success flash */}
        {lastOrder && (
          <div className="flex items-center gap-2 bg-success/10 px-4 py-2">
            <Check className="h-3.5 w-3.5 text-success" />
            <span className="text-[12px] font-medium text-success">{lastOrder} placed successfully</span>
          </div>
        )}

        {/* Cart items */}
        <ScrollArea className="flex-1">
          {cart.length === 0 ? (
            <div className="flex h-40 items-center justify-center">
              <p className="text-[12px] text-muted-foreground">Tap items to add to order</p>
            </div>
          ) : (
            <div className="flex flex-col gap-px p-2">
              {cart.map((item) => (
                <div key={item.menuItemId} className="flex items-center gap-2 rounded-md px-2 py-2 hover:bg-muted/40">
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-foreground truncate">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground">${item.price.toFixed(2)} ea</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => updateQty(item.menuItemId, -1)} className="flex h-6 w-6 items-center justify-center rounded border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-[12px] font-semibold text-foreground tabular-nums">{item.quantity}</span>
                    <button type="button" onClick={() => updateQty(item.menuItemId, 1)} className="flex h-6 w-6 items-center justify-center rounded border border-border text-muted-foreground hover:bg-muted hover:text-foreground">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <span className="w-14 text-right text-[12px] font-semibold text-foreground tabular-nums">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                  <button type="button" onClick={() => removeItem(item.menuItemId)} className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Cart totals + payment */}
        <div className="border-t border-border p-3">
          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[12px]">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium text-foreground tabular-nums">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[12px]">
              <span className="text-muted-foreground">Tax (8.5%)</span>
              <span className="font-medium text-foreground tabular-nums">${tax.toFixed(2)}</span>
            </div>
            <div className="my-1 h-px bg-border" />
            <div className="flex justify-between">
              <span className="text-[13px] font-semibold text-foreground">Total</span>
              <span className="text-[16px] font-bold text-primary tabular-nums">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {paymentMethods.map((m) => (
              <button
                type="button"
                key={m.key}
                onClick={() => setSelectedPayment(m.key)}
                className={`flex flex-col items-center gap-0.5 rounded-md border py-2 text-[10px] font-medium transition-colors ${
                  selectedPayment === m.key
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                }`}
              >
                <m.icon className="h-4 w-4" />
                {m.label}
              </button>
            ))}
          </div>

          <Button
            className="mt-2.5 w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-9 text-[13px]"
            disabled={cart.length === 0 || !selectedPayment}
            onClick={handlePlace}
          >
            Place Order &middot; ${total.toFixed(2)}
          </Button>
        </div>
      </div>
    </div>
  )
}
