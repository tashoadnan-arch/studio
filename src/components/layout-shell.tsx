
'use client';

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useLanguage } from "@/context/language-context"
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from "@/firebase"
import { doc } from "firebase/firestore"
import { LogIn, LogOut } from "lucide-react"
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

  // Route Guard Logic
  useEffect(() => {
    if (mounted && !isRoleLoading && userData) {
      const isAdmin = userData.role === 'admin';
      const adminRoutes = ['/', '/dashboard']; // Root is dashboard
      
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

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex min-h-screen w-full bg-background font-body flex-col" suppressHydrationWarning>
        <nav style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: '0 40px',
          height: '70px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(14, 138, 110, 0.1)',
          fontFamily: "'Inter', sans-serif"
        }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{
              width: '42px',
              height: '42px',
              background: 'linear-gradient(145deg, #0E8A6E, #0B3D2E)',
              clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              boxShadow: '0 0 20px rgba(14, 138, 110, 0.2)'
            }}>
              💊
            </div>
            <span style={{ fontSize: '20px', fontWeight: '700', color: '#0B3D2E', letterSpacing: '0.2px', display: 'flex', alignItems: 'center' }}>
              Pharma<span style={{ color: '#D4A843' }}>CorTex</span>
            </span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            {isAdmin && (
              <Link href="/" style={{
                fontSize: '13px',
                fontWeight: '600',
                color: pathname === '/' ? '#0E8A6E' : 'rgba(11, 61, 46, 0.5)',
                textDecoration: 'none',
                transition: 'color 0.2s'
              }}>
                🏠 {t('nav_home')}
              </Link>
            )}
            <Link href="/inventory" style={{
              fontSize: '13px',
              fontWeight: '600',
              color: pathname === '/inventory' ? '#0E8A6E' : 'rgba(11, 61, 46, 0.5)',
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}>
              🏢 {t('nav_inventory')}
            </Link>
            <Link href="/refills" style={{
              fontSize: '13px',
              fontWeight: '600',
              color: pathname === '/refills' ? '#0E8A6E' : 'rgba(11, 61, 46, 0.5)',
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}>
              🔔 {isAdmin ? t('nav_refill') : t('nav_my_refills')}
            </Link>
            <Link href="/orders" style={{
              fontSize: '13px',
              fontWeight: '600',
              color: pathname === '/orders' ? '#0E8A6E' : 'rgba(11, 61, 46, 0.5)',
              textDecoration: 'none',
              transition: 'color 0.2s',
              whiteSpace: 'nowrap'
            }}>
              🛒 {isAdmin ? t('nav_orders') : t('nav_my_orders')}
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button 
              onClick={toggleLanguage}
              style={{ 
                background: 'rgba(14, 138, 110, 0.05)', 
                border: '1px solid rgba(14, 138, 110, 0.15)', 
                color: '#0E8A6E', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '6px 12px',
                borderRadius: '8px',
                transition: 'all 0.2s'
              }}
            >
              <div style={{
                fontSize: '14px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <span>अ</span>
                <span style={{ fontSize: '10px', opacity: 0.5 }}>/</span>
                <span>A</span>
              </div>
            </button>
            <Link href="/assistant" style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              borderRadius: '100px',
              background: 'linear-gradient(135deg, #D4A843, #B8860B)',
              color: '#040F0A',
              fontSize: '13px',
              fontWeight: '700',
              textDecoration: 'none',
              letterSpacing: '0.3px',
              boxShadow: '0 4px 16px rgba(212, 168, 67, 0.15)',
              transition: 'all 0.2s'
            }}>
              👨‍⚕️ {t('nav_assistant')}
            </Link>
            {user?.isAnonymous ? (
              <Link href="/login" style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 18px',
                borderRadius: '100px',
                border: '1px solid #0E8A6E',
                color: '#0E8A6E',
                fontSize: '13px',
                fontWeight: '700',
                textDecoration: 'none',
                transition: 'all 0.2s'
              }}>
                <LogIn className="h-4 w-4" />
                Login
              </Link>
            ) : (
              <button 
                onClick={handleSignOut}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 18px',
                  borderRadius: '100px',
                  border: '1px solid #ef4444',
                  color: '#ef4444',
                  fontSize: '13px',
                  fontWeight: '700',
                  background: 'transparent',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            )}
          </div>
        </nav>

        <div style={{ height: '70px' }}></div>

        <div className="flex flex-1">
          <AppSidebar className="lg:hidden" />
          <SidebarInset className="flex flex-col">
            <main className="flex-1 overflow-auto flex flex-col">
              <div className="flex-1 p-6 lg:p-10">
                <div className="max-w-7xl mx-auto w-full">
                  {children}
                </div>
              </div>
              
              <footer style={{ background: '#f0fdf4', borderTop: '1px solid rgba(14, 138, 110, 0.1)', padding: '48px 24px', fontFamily: "'Inter', sans-serif", color: 'rgba(11, 61, 46, 0.6)', textAlign: 'center' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyItems: 'center', gap: '12px', marginBottom: '20px', justifyContent: 'center' }}>
                    <div style={{ width: '40px', height: '40px', background: 'linear-gradient(145deg, #0E8A6E, #0B5345)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>💊</div>
                    <span style={{ fontSize: '20px', fontWeight: '700', color: '#0B3D2E', letterSpacing: '0.3px' }}>Pharma<span style={{ color: '#D4A843' }}>CorTex</span></span>
                  </div>

                  <p style={{ fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '28px', color: 'rgba(11, 61, 46, 0.4)' }}>{t('footer_tagline')}</p>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '28px', fontSize: '13px' }}>
                    <Link href="/" style={{ color: 'rgba(11, 61, 46, 0.6)', textDecoration: 'none' }}>{t('nav_home')}</Link>
                    <Link href="#" style={{ color: 'rgba(11, 61, 46, 0.6)', textDecoration: 'none' }}>About</Link>
                    <Link href="#" style={{ color: 'rgba(11, 61, 46, 0.6)', textDecoration: 'none' }}>Services</Link>
                    <Link href="#" style={{ color: 'rgba(11, 61, 46, 0.6)', textDecoration: 'none' }}>Blog</Link>
                    <Link href="#" style={{ color: 'rgba(11, 61, 46, 0.6)', textDecoration: 'none' }}>Contact</Link>
                    <Link href="#" style={{ color: 'rgba(11, 61, 46, 0.6)', textDecoration: 'none' }}>Privacy Policy</Link>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' }}>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.15)', color: '#0E8A6E' }}>⚡ {t('footer_delivery')}</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.15)', color: '#0E8A6E' }}>🔒 {t('footer_encryption')}</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.15)', color: '#0E8A6E' }}>👨‍⚕️ {t('footer_pharmacist')}</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.15)', color: '#0E8A6E' }}>🤖 {t('footer_interaction')}</span>
                  </div>

                  <div style={{ height: '1px', background: 'rgba(14, 138, 110, 0.08)', marginBottom: '24px' }}></div>

                  <p style={{ fontSize: '12px' }}>© 2025 PharmaCorTex. All rights reserved. | Licensed Digital Pharmacy Platform</p>
                  <p style={{ fontSize: '11px', marginTop: '6px', color: 'rgba(11, 61, 46, 0.3)' }}>{t('footer_disclaimer')}</p>
                </div>
              </footer>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  )
}
