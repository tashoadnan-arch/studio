
"use client"

import * as React from "react"
import {
  LayoutDashboard,
  Pill,
  ShoppingCart,
  MessageSquare,
  Bell,
  Heart,
  LogOut,
  User
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useLanguage } from "@/context/language-context"
import { useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase"
import { doc } from "firebase/firestore"

export function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const { user } = useUser()
  const db = useFirestore()

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: userData } = useDoc(userDocRef);
  const isAdmin = userData?.role === 'admin';

  const navItems = [
    ...(isAdmin ? [{
      title: t('nav_dashboard'),
      url: "/",
      icon: LayoutDashboard,
    }] : []),
    {
      title: t('nav_inventory'),
      url: "/inventory",
      icon: Pill,
    },
    {
      title: isAdmin ? t('nav_orders') : t('nav_my_orders'),
      url: "/orders",
      icon: ShoppingCart,
    },
    {
      title: t('nav_assistant'),
      url: "/assistant",
      icon: MessageSquare,
    },
    {
      title: isAdmin ? t('nav_refill') : t('nav_my_refills'),
      url: "/refills",
      icon: Bell,
    },
  ]

  const userInfo = {
    name: userData?.email?.split('@')[0] || "Guest",
    email: userData?.email || "",
    avatar: "https://picsum.photos/seed/user/100/100",
    role: isAdmin ? "Administrator" : "Patient"
  }

  return (
    <Sidebar className={className}>
      <SidebarHeader className="h-16 flex items-center px-6 border-b">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Heart className="h-5 w-5 fill-current" />
          </div>
          <span className="font-headline font-bold text-lg tracking-tight text-primary">farmaCortex</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/70">
            {t('sidebar_label')}
          </SidebarGroupLabel>
          <SidebarGroupContent className="px-2">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.url}
                    tooltip={item.title}
                    className="h-11"
                  >
                    <Link href={item.url}>
                      <item.icon className="h-5 w-5" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t bg-muted/30">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-10 w-10 border-2 border-primary/20">
            <AvatarImage src={userInfo.avatar} />
            <AvatarFallback>{userInfo.name[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold truncate leading-none mb-1">{userInfo.name}</span>
            <span className="text-xs text-muted-foreground truncate">{userInfo.role}</span>
          </div>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full text-muted-foreground hover:text-foreground">
              <User className="h-4 w-4 mr-2" />
              <span>Profile</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton className="w-full text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4 mr-2" />
              <span>Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
