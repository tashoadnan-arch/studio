
"use client"

import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Pill, ShoppingCart, Bell, MessageSquare, ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Dashboard() {
  const stats = [
    { title: "Total Orders", value: "1,284", change: "+12.5%", trending: "up", icon: ShoppingCart },
    { title: "Stock Value", value: "$45,290", change: "-2.4%", trending: "down", icon: Pill },
    { title: "AI Consults", value: "342", change: "+18.2%", trending: "up", icon: MessageSquare },
    { title: "Refill Alerts", value: "28", change: "Action Needed", trending: "none", icon: Bell },
  ]

  const recentOrders = [
    { id: "ORD-001", customer: "John Doe", medication: "Amoxicillin 500mg", status: "Processing", date: "10 mins ago" },
    { id: "ORD-002", customer: "Jane Smith", medication: "Lisinopril 10mg", status: "Ready", date: "25 mins ago" },
    { id: "ORD-003", customer: "Michael Brown", medication: "Atorvastatin 20mg", status: "Shipped", date: "1 hour ago" },
  ]

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Welcome back, Sarah</h1>
          <p className="text-muted-foreground mt-1">Here's what's happening at Agentic AI Pharmacy today.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="overflow-hidden border-none shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-secondary rounded-xl text-primary">
                    <stat.icon className="h-6 w-6" />
                  </div>
                  {stat.trending !== "none" && (
                    <div className={`flex items-center text-xs font-medium ${stat.trending === "up" ? "text-green-600" : "text-red-600"}`}>
                      {stat.change}
                      {stat.trending === "up" ? <ArrowUpRight className="h-3 w-3 ml-0.5" /> : <ArrowDownRight className="h-3 w-3 ml-0.5" />}
                    </div>
                  )}
                  {stat.trending === "none" && <Badge variant="secondary" className="bg-primary/10 text-primary border-none">{stat.change}</Badge>}
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4 border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-headline font-bold">Recent Orders</CardTitle>
                <CardDescription>Track the latest prescription fulfillments.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/orders">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-1">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground text-xs">
                        {order.customer.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{order.customer}</p>
                        <p className="text-xs text-muted-foreground truncate">{order.medication}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={order.status === "Ready" ? "default" : "secondary"} className={order.status === "Ready" ? "bg-accent text-white" : ""}>
                        {order.status}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-1 uppercase">{order.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3 border-none shadow-sm bg-primary text-primary-foreground relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <TrendingUp className="h-32 w-32" />
            </div>
            <CardHeader>
              <CardTitle className="font-headline font-bold">AI Insights</CardTitle>
              <CardDescription className="text-primary-foreground/80">Refinement based on last week's trends.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
                <p className="text-sm font-medium">Predicted Refill Surge</p>
                <p className="text-xs text-primary-foreground/70 mt-1">High demand expected for Insulin Glargine next Monday. Ensure stock is updated.</p>
              </div>
              <div className="p-4 bg-white/10 rounded-lg backdrop-blur-sm border border-white/20">
                <p className="text-sm font-medium">Assistant Efficiency</p>
                <p className="text-xs text-primary-foreground/70 mt-1">AI Assistant successfully handled 84% of basic dosage queries without staff escalation.</p>
              </div>
              <Button variant="secondary" className="w-full mt-4 font-semibold text-primary" asChild>
                <Link href="/assistant">Talk to Assistant</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Shell>
  )
}
