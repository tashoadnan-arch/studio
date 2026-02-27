
"use client"

import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Bell, Search, Heart, LayoutDashboard, Pill, ShoppingCart, MessageSquare, Bell as BellIcon, HelpCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Inventory",
    url: "/inventory",
    icon: Pill,
  },
  {
    title: "Orders",
    url: "/orders",
    icon: ShoppingCart,
  },
  {
    title: "AI Assistant",
    url: "/assistant",
    icon: MessageSquare,
  },
  {
    title: "Refill Alerts",
    url: "/refills",
    icon: BellIcon,
  },
]

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex min-h-screen w-full bg-background font-body flex-col">
        {/* Top Header with Navigation */}
        <header className="sticky top-0 z-50 flex h-16 items-center border-b bg-background/80 backdrop-blur-md px-6 justify-between gap-4">
          <div className="flex items-center gap-8 flex-1">
            <SidebarTrigger className="lg:hidden" />
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Heart className="h-5 w-5 fill-current" />
              </div>
              <span className="font-headline font-bold text-lg tracking-tight text-primary">farmaCortex</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.url}
                  variant="ghost"
                  asChild
                  className={cn(
                    "h-9 px-4 text-sm font-medium transition-colors",
                    pathname === item.url 
                      ? "bg-secondary text-primary font-semibold" 
                      : "text-muted-foreground hover:text-primary hover:bg-secondary/50"
                  )}
                >
                  <Link href={item.url} className="flex items-center gap-2">
                    <item.icon className="h-4 w-4" />
                    {item.title}
                  </Link>
                </Button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-full max-w-[240px] hidden md:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="pl-9 bg-muted/50 border-none focus-visible:ring-primary/20 h-9 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-9 w-9">
                <HelpCircle className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary h-9 w-9">
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary border-2 border-background" />
              </Button>
              <div className="h-8 w-px bg-border mx-1" />
              <div className="flex items-center gap-2 px-3 py-1 bg-secondary rounded-full border border-primary/10">
                <Heart className="h-3 w-3 text-primary fill-current" />
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider">PHARMACIST MODE</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-1">
          {/* Sidebar is primarily for mobile/collapsed navigation now */}
          <AppSidebar className="lg:hidden" />
          <SidebarInset className="flex flex-col">
            <main className="flex-1 overflow-auto p-6 lg:p-10">
              <div className="max-w-7xl mx-auto w-full">
                {children}
              </div>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  )
}
