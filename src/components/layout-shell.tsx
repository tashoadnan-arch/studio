'use client';

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useLanguage } from "@/context/language-context"
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from "@/firebase"
import { doc } from "firebase/firestore"
import { LogIn, LogOut, Heart, Zap } from "lucide-react"
import { signOut } from "firebase/auth"
import { useToast } from "@/hooks/use-toast"

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const { toggleLanguage, t } = useLanguage()
  const { user } = useUser()
  const auth = useAuth()
  const db = useFirestore()
  const { toast } = useToast()

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: userData, isLoading: isRoleLoading } = useDoc(userDocRef);

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !isRoleLoading && userData) {
      const isAdmin = userData.role === 'admin';
      const adminRoutes = ['/'];
      
      if (!isAdmin && adminRoutes.includes(pathname)) {
        router.push('/assistant');
      }
    }
  }, [mounted, isRoleLoading, userData, pathname, router]);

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

  if (!mounted) {
    return null
  }

  const isAdmin = userData?.role === 'admin';
  const isGuest = !user || user.isAnonymous;

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex min-h-screen w-full bg-background font-body flex-col" suppressHydrationWarning>
        <nav className="fixed top-0 left-0 right-0 z-[100] h-[70px] flex items-center justify-between px-10 bg-white/95 backdrop-blur-xl border-b border-primary/10 shadow-sm">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-[42px] h-[42px] bg-gradient-to-br from-primary to-pctx-forest [clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)] flex items-center justify-center text-xl shadow-lg shadow-primary/20">
              <Heart className="h-5 w-5 text-white fill-current" />
            </div>
            <span className="text-xl font-bold text-pctx-forest tracking-tight">
              Pharma<span className="text-accent">CorTex</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {isAdmin && (
              <Link href="/" className={`text-[13px] font-bold transition-colors ${pathname === '/' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}>
                🏠 {t('nav_home')}
              </Link>
            )}
            <Link href="/inventory" className={`text-[13px] font-bold transition-colors ${pathname === '/inventory' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}>
              🏢 {t('nav_inventory')}
            </Link>
            <Link href="/refills" className={`text-[13px] font-bold transition-colors ${pathname === '/refills' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}>
              🔔 {isAdmin ? t('nav_refill') : t('nav_my_refills')}
            </Link>
            <Link href="/orders" className={`text-[13px] font-bold transition-colors ${pathname === '/orders' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}>
              🛒 {isAdmin ? t('nav_orders') : t('nav_my_orders')}
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={toggleLanguage}
              className="bg-primary/5 border border-primary/15 text-primary px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-bold text-sm hover:bg-primary/10 transition-all"
            >
              <span>अ</span>
              <span className="text-[10px] opacity-40">/</span>
              <span>A</span>
            </button>
            <div className="flex gap-2">
              <Link href="/assistant" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-white text-[13px] font-bold shadow-md hover:scale-105 transition-all">
                👨‍⚕️ {t('nav_assistant')}
              </Link>
              <Link href="/assistant-2" className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-accent to-[#B8860B] text-pctx-deep text-[13px] font-bold shadow-md shadow-accent/20 hover:scale-105 transition-all">
                <Zap className="h-4 w-4" /> {t('nav_assistant_2')}
              </Link>
            </div>
            {isGuest ? (
              <Link href="/login" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary text-primary text-[13px] font-bold hover:bg-primary/5 transition-all">
                <LogIn className="h-4 w-4" />
                Login
              </Link>
            ) : (
              <button 
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-destructive text-destructive text-[13px] font-bold hover:bg-destructive/5 transition-all"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            )}
          </div>
        </nav>

        <div className="h-[70px]"></div>

        <div className="flex flex-1">
          <AppSidebar className="lg:hidden" />
          <SidebarInset className="flex flex-col">
            <main className="flex-1 overflow-auto flex flex-col">
              <div className="flex-1 p-6 lg:p-10">
                <div className="max-w-7xl mx-auto w-full">
                  {children}
                </div>
              </div>
              
              <footer className="bg-green-50/50 border-t border-primary/10 py-12 px-6 text-center text-pctx-forest/60">
                <div className="max-w-[900px] mx-auto">
                  <div className="flex items-center justify-center gap-3 mb-5">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-pctx-forest [clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)] flex items-center justify-center text-lg shadow-lg shadow-primary/20">
                      <Heart className="h-4 w-4 text-white fill-current" />
                    </div>
                    <span className="text-xl font-bold text-pctx-forest tracking-tight">Pharma<span className="text-accent">CorTex</span></span>
                  </div>

                  <p className="text-[10px] tracking-[2px] uppercase mb-7 opacity-50">{t('footer_tagline')}</p>

                  <div className="flex justify-center gap-6 flex-wrap mb-7 text-[13px]">
                    <Link href="/" className="hover:text-primary transition-colors">{t('nav_home')}</Link>
                    <Link href="#" className="hover:text-primary transition-colors">About</Link>
                    <Link href="#" className="hover:text-primary transition-colors">Services</Link>
                    <Link href="#" className="hover:text-primary transition-colors">Contact</Link>
                    <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
                  </div>

                  <div className="flex justify-center gap-3 flex-wrap mb-8">
                    <span className="text-[11px] px-3 py-1 rounded-full border border-primary/15 text-primary">⚡ {t('footer_delivery')}</span>
                    <span className="text-[11px] px-3 py-1 rounded-full border border-primary/15 text-primary">🔒 {t('footer_encryption')}</span>
                    <span className="text-[11px] px-3 py-1 rounded-full border border-primary/15 text-primary">👨‍⚕️ {t('footer_pharmacist')}</span>
                    <span className="text-[11px] px-3 py-1 rounded-full border border-primary/15 text-primary">🤖 {t('footer_interaction')}</span>
                  </div>

                  <div className="h-px bg-primary/5 mb-6"></div>

                  <p className="text-[12px]">© 2025 PharmaCorTex. All rights reserved. | Licensed Digital Pharmacy Platform</p>
                  <p className="text-[11px] mt-2 opacity-40">{t('footer_disclaimer')}</p>
                </div>
              </footer>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  )
}
