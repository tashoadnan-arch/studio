
"use client"

import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { Bell, Search, Heart, LayoutDashboard, Pill, ShoppingCart, MessageSquare, Bell as BellIcon, HelpCircle, LogOut, User } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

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

const user = {
  name: "Dr. Sarah Smith",
  email: "sarah.smith@pharmacy.com",
  avatar: "https://picsum.photos/seed/sarah/100/100",
  role: "Lead Pharmacist"
}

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
            <div className="relative w-full max-w-[200px] hidden xl:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="pl-9 bg-muted/50 border-none focus-visible:ring-primary/20 h-9 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary h-9 w-9 hidden md:flex">
                <HelpCircle className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-primary h-9 w-9">
                <Bell className="h-4 w-4" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary border-2 border-background" />
              </Button>
              
              <div className="h-8 w-px bg-border mx-1 hidden sm:block" />
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                    <Avatar className="h-9 w-9 border border-primary/10">
                      <AvatarImage src={user.avatar} alt={user.name} />
                      <AvatarFallback>SS</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.role}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-secondary rounded-full border border-primary/10">
                <Heart className="h-3 w-3 text-primary fill-current" />
                <span className="text-[10px] font-bold text-primary uppercase tracking-wider">PHARMACIST</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-1">
          {/* Sidebar is primarily for mobile/collapsed navigation now */}
          <AppSidebar className="lg:hidden" />
          <SidebarInset className="flex flex-col">
            <main className="flex-1 overflow-auto flex flex-col">
              <div className="flex-1 p-6 lg:p-10">
                <div className="max-w-7xl mx-auto w-full">
                  {children}
                </div>
              </div>
              
              <footer style={{ background: '#061510', borderTop: '1px solid rgba(14,138,110,0.2)', padding: '40px 24px', fontFamily: "'Inter', sans-serif", color: 'rgba(255,255,255,0.45)', textAlign: 'center' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                  
                  {/* Logo */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
                    <div style={{ width: '40px', height: '40px', background: 'linear-gradient(145deg,#0E8A6E,#0B5345)', clipPath: 'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>💊</div>
                    <span style={{ fontSize: '20px', fontWeight: '700', color: 'white', letterSpacing: '0.3px' }}>Pharma<span style={{ color: '#D4A843' }}>CorTex</span></span>
                  </div>

                  {/* Tagline */}
                  <p style={{ fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '24px', color: 'rgba(255,255,255,0.3)' }}>AI-Powered Smart Pharmacy</p>

                  {/* Links */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '24px', fontSize: '13px' }}>
                    <Link href="/" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Home</Link>
                    <Link href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>About</Link>
                    <Link href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Services</Link>
                    <Link href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Blog</Link>
                    <Link href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Contact</Link>
                    <Link href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Privacy Policy</Link>
                  </div>

                  {/* Features */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14,138,110,0.3)', color: '#1DC99A' }}>⚡ 48hr Delivery</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14,138,110,0.3)', color: '#1DC99A' }}>🔒 Bank-Grade Encryption</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14,138,110,0.3)', color: '#1DC99A' }}>👨‍⚕️ 24/7 Pharmacist Access</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14,138,110,0.3)', color: '#1DC99A' }}>🤖 AI Drug Interaction Check</span>
                  </div>

                  {/* Divider */}
                  <div style={{ height: '1px', background: 'rgba(14,138,110,0.15)', marginBottom: '20px' }}></div>

                  {/* Bottom */}
                  <p style={{ fontSize: '12px' }}>© 2025 PharmaCorTex. All rights reserved. | Licensed Digital Pharmacy Platform</p>
                  <p style={{ fontSize: '11px', marginTop: '6px', color: 'rgba(255,255,255,0.25)' }}>All medications dispensed under pharmacist supervision. This platform does not replace professional medical advice.</p>

                </div>
              </footer>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  )
}
