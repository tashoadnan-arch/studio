"use client"

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { useLanguage } from "@/context/language-context"

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)
  const { toggleLanguage, t } = useLanguage()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <div className="flex min-h-screen w-full bg-background font-body flex-col" suppressHydrationWarning>
        {/* Fixed Navigation Header */}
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
          background: 'rgba(4, 15, 10, 0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(14, 138, 110, 0.18)',
          fontFamily: "'Inter', sans-serif"
        }}>
          {/* Logo */}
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
              boxShadow: '0 0 20px rgba(14, 138, 110, 0.35)'
            }}>
              💊
            </div>
            <span style={{ fontSize: '20px', fontWeight: '700', color: 'white', letterSpacing: '0.2px', display: 'flex', alignItems: 'center' }}>
              Pharma<span style={{ color: '#D4A843' }}>CorTex</span>
            </span>
          </Link>

          {/* Nav Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            <Link href="/inventory" style={{
              fontSize: '13px',
              fontWeight: '500',
              color: pathname === '/inventory' ? 'white' : 'rgba(232, 245, 240, 0.5)',
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}>
              📦 {t('nav_inventory')}
            </Link>
            <Link href="/" style={{
              fontSize: '13px',
              fontWeight: '500',
              color: pathname === '/' ? 'white' : 'rgba(232, 245, 240, 0.5)',
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}>
              🏠 {t('nav_home')}
            </Link>
            <Link href="/refills" style={{
              fontSize: '13px',
              fontWeight: '500',
              color: pathname === '/refills' ? 'white' : 'rgba(232, 245, 240, 0.5)',
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}>
              🔔 {t('nav_refill')}
            </Link>
            <Link href="/orders" style={{
              fontSize: '13px',
              fontWeight: '500',
              color: pathname === '/orders' ? 'white' : 'rgba(232, 245, 240, 0.5)',
              textDecoration: 'none',
              transition: 'color 0.2s',
              whiteSpace: 'nowrap'
            }}>
              🛒 {t('nav_orders')} / ✅ {t('nav_confirmation')}
            </Link>
          </div>

          {/* Right Section: Language & Assistant */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <button 
              onClick={toggleLanguage}
              style={{ 
                background: 'none', 
                border: '1px solid rgba(14, 138, 110, 0.3)', 
                color: 'rgba(232, 245, 240, 0.8)', 
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px 8px',
                borderRadius: '8px',
                transition: 'all 0.2s'
              }}
            >
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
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
              boxShadow: '0 4px 16px rgba(212, 168, 67, 0.25)',
              transition: 'all 0.2s'
            }}>
              👨‍⚕️ {t('nav_assistant')}
            </Link>
          </div>
        </nav>

        {/* Push page content below fixed nav */}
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
              
              <footer style={{ background: '#061510', borderTop: '1px solid rgba(14, 138, 110, 0.2)', padding: '48px 24px', fontFamily: "'Inter', sans-serif", color: 'rgba(255, 255, 255, 0.45)', textAlign: 'center' }}>
                <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                  
                  {/* Logo */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '20px' }}>
                    <div style={{ width: '40px', height: '40px', background: 'linear-gradient(145deg, #0E8A6E, #0B5345)', clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>💊</div>
                    <span style={{ fontSize: '20px', fontWeight: '700', color: 'white', letterSpacing: '0.3px' }}>Pharma<span style={{ color: '#D4A843' }}>CorTex</span></span>
                  </div>

                  {/* Tagline */}
                  <p style={{ fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '28px', color: 'rgba(255, 255, 255, 0.3)' }}>{t('footer_tagline')}</p>

                  {/* Links */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginBottom: '28px', fontSize: '13px' }}>
                    <Link href="/" style={{ color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none' }}>{t('nav_home')}</Link>
                    <Link href="#" style={{ color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none' }}>About</Link>
                    <Link href="#" style={{ color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none' }}>Services</Link>
                    <Link href="#" style={{ color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none' }}>Blog</Link>
                    <Link href="#" style={{ color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none' }}>Contact</Link>
                    <Link href="#" style={{ color: 'rgba(255, 255, 255, 0.5)', textDecoration: 'none' }}>Privacy Policy</Link>
                  </div>

                  {/* Features */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' }}>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.3)', color: '#1DC99A' }}>⚡ {t('footer_delivery')}</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.3)', color: '#1DC99A' }}>🔒 {t('footer_encryption')}</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.3)', color: '#1DC99A' }}>👨‍⚕️ {t('footer_pharmacist')}</span>
                    <span style={{ fontSize: '12px', padding: '6px 14px', borderRadius: '100px', border: '1px solid rgba(14, 138, 110, 0.3)', color: '#1DC99A' }}>🤖 {t('footer_interaction')}</span>
                  </div>

                  {/* Divider */}
                  <div style={{ height: '1px', background: 'rgba(14, 138, 110, 0.15)', marginBottom: '24px' }}></div>

                  {/* Bottom */}
                  <p style={{ fontSize: '12px' }}>© 2025 PharmaCorTex. All rights reserved. | Licensed Digital Pharmacy Platform</p>
                  <p style={{ fontSize: '11px', marginTop: '6px', color: 'rgba(255, 255, 255, 0.25)' }}>{t('footer_disclaimer')}</p>

                </div>
              </footer>
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  )
}
