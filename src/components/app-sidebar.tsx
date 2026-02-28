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
  User,
  LogIn,
  Zap
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "firebase/auth"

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
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from "@/firebase"
import { doc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"

export function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLanguage()
  const { user } = useUser()
  const auth = useAuth()
  const db = useFirestore()
  const { toast } = useToast()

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
      title: t('nav_assistant_2'),
      url: "/assistant-2",
      icon: Zap,
    },
    {
      title: isAdmin ? t('nav_refill') : t('nav_my_refills'),
      url: "/refills",
      icon: Bell,
    },
  ]

  const userInfo = {
    name: user?.isAnonymous ? "Guest" : (userData?.email?.split('@')[0] || "User"),
    email: user?.email || "anonymous",
    avatar: "https://picsum.photos/seed/user/100/100",
    role: isAdmin ? "Administrator" : (user?.isAnonymous ? "Guest Visitor" : "Patient")
  }

  const handleSignOut = async () => {
    try {
      await signOut(auth)
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out of the workstation.",
      })
      router.push("/login")
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Sign Out Error",
        description: "Failed to sign out. Please try again.",
      })
    }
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
          {!user?.isAnonymous ? (
            <>
              <SidebarMenuItem>
                <SidebarMenuButton className="w-full text-muted-foreground hover:text-foreground">
                  <User className="h-4 w-4 mr-2" />
                  <span>Profile</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  <span>Sign Out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </>
          ) : (
            <SidebarMenuItem>
              <SidebarMenuButton asChild className="w-full text-primary font-bold">
                <Link href="/login">
                  <LogIn className="h-4 w-4 mr-2" />
                  <span>Login / Register</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
