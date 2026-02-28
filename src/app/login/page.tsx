"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useUser, initiateEmailSignIn, initiateEmailSignUp } from "@/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { Eye, EyeOff, ShieldCheck, Zap, Bell, MessageSquare, Bot, ArrowRight, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

export default function LoginPage() {
  const auth = useAuth()
  const { user, isUserLoading } = useUser()
  const router = useRouter()
  const { toast } = useToast()
  
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Form states
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  useEffect(() => {
    // If user is already a full staff member (not anonymous or has email), redirect
    if (user && !user.isAnonymous) {
      router.push("/")
    }
  }, [user, router])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Please enter your email and password." })
      return
    }
    setIsLoading(true)
    initiateEmailSignIn(auth, email, password)
    // Non-blocking call. Redirect is handled by the useEffect above when user state updates
    toast({ title: "Authenticating", description: "Verifying your clinical credentials..." })
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password || !firstName || !lastName) {
      toast({ variant: "destructive", title: "Missing Fields", description: "Please complete all fields to register." })
      return
    }
    if (password !== confirmPassword) {
      toast({ variant: "destructive", title: "Mismatch", description: "Passwords do not match." })
      return
    }
    setIsLoading(true)
    initiateEmailSignUp(auth, email, password)
    toast({ title: "Creating Account", description: "Provisioning your PharmaCorTex workstation..." })
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#040F0A] overflow-hidden">
      {/* Background elements */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_10%_20%,rgba(14,138,110,0.16)_0%,transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_90%_85%,rgba(11,61,46,0.22)_0%,transparent_55%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(14,138,110,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(14,138,110,0.045)_1px,transparent_1px)] bg-[size:56px_56px]" />
      </div>

      {/* Left Panel: Brand & Hero */}
      <div className="relative z-10 hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#0B3D2E]/95 to-[#040F0A]/98 border-r border-[#0E8A6E]/20">
        <div className="flex items-center gap-4 animate-fade-up">
          <div className="w-12 h-12 bg-gradient-to-br from-[#0E8A6E] to-[#0B3D2E] [clip-path:polygon(50%_0%,100%_25%,100%_75%,50%_100%,0%_75%,0%_25%)] flex items-center justify-center text-2xl shadow-[0_0_28px_rgba(14,138,110,0.45)]">
            💊
          </div>
          <div className="font-serif-display text-2xl font-bold text-white tracking-tight">
            Pharma<span className="text-[#D4A843]">CorTex</span>
          </div>
        </div>

        <div className="space-y-6 animate-fade-up [animation-delay:150ms]">
          <h2 className="font-serif-display text-5xl font-bold text-white leading-[1.1]">
            Your <em className="italic text-[#D4A843]">Smarter</em><br />
            Pharmacy<br />
            <span className="text-[#1DC99A]">Starts Here.</span>
          </h2>
          <p className="text-sm text-white/40 leading-relaxed max-w-sm font-light">
            AI-powered medication management, 24/7 pharmacist access, and 48hr doorstep delivery — all in one platform.
          </p>
        </div>

        <div className="space-y-4 animate-fade-up [animation-delay:300ms]">
          {[
            { icon: Bot, label: "AI Drug Interaction Check", desc: "every order screened automatically" },
            { icon: Bell, label: "Smart Refill Alerts", desc: "48hrs before you run out" },
            { icon: MessageSquare, label: "Pharma Doctor AI", desc: "ask anything, anytime" },
            { icon: Lock, label: "Bank-Grade Encryption", desc: "your health data is safe" },
            { icon: Zap, label: "48hr Doorstep Delivery", desc: "licensed medications fast" },
          ].map((feat, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-9 h-9 rounded-xl bg-[#0E8A6E]/10 border border-[#0E8A6E]/25 flex items-center justify-center">
                <feat.icon className="h-4 w-4 text-[#1DC99A]" />
              </div>
              <div className="text-[13px] text-white/50">
                <strong className="text-white/80 font-semibold">{feat.label}</strong> — {feat.desc}
              </div>
            </div>
          ))}
        </div>

        <div className="text-[11px] text-white/20 tracking-widest uppercase animate-fade-up [animation-delay:450ms]">
          © 2025 PharmaCorTex · Licensed Digital Pharmacy · HIPAA Compliant
        </div>
      </div>

      {/* Right Panel: Form Card */}
      <div className="relative z-10 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-[420px] animate-fade-up">
          {/* Tabs */}
          <div className="flex bg-black/30 border border-[#0E8A6E]/20 rounded-2xl p-1 mb-8">
            <button
              onClick={() => setMode('login')}
              className={cn(
                "flex-1 py-3 rounded-xl text-xs font-bold transition-all tracking-wide",
                mode === 'login' ? "bg-[#0E8A6E] text-white shadow-xl shadow-[#0E8A6E]/30" : "text-white/40 hover:text-white/70"
              )}
            >
              SIGN IN
            </button>
            <button
              onClick={() => setMode('register')}
              className={cn(
                "flex-1 py-3 rounded-xl text-xs font-bold transition-all tracking-wide",
                mode === 'register' ? "bg-[#0E8A6E] text-white shadow-xl shadow-[#0E8A6E]/30" : "text-white/40 hover:text-white/70"
              )}
            >
              NEW USER
            </button>
          </div>

          <div className="mb-8">
            <h1 className="font-serif-display text-3xl font-bold text-white mb-2">
              {mode === 'login' ? "Welcome back 👋" : "Create account ✨"}
            </h1>
            <p className="text-sm text-white/40">
              {mode === 'login' ? "Sign in to your PharmaCorTex workstation" : "Join PharmaCorTex — your smart pharmacy"}
            </p>
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">First Name</Label>
                  <Input 
                    placeholder="Sarah" 
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="bg-black/40 border-white/10 rounded-xl h-12 focus:ring-[#0E8A6E]" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Last Name</Label>
                  <Input 
                    placeholder="Smith" 
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="bg-black/40 border-white/10 rounded-xl h-12 focus:ring-[#0E8A6E]" 
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Email Address</Label>
              <Input 
                type="email" 
                placeholder="sarah.smith@pharmacy.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-black/40 border-white/10 rounded-xl h-12 focus:ring-[#0E8A6E]" 
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Password</Label>
                {mode === 'login' && <a href="#" className="text-[10px] text-[#0E8A6E] hover:text-[#1DC99A] font-bold">Forgot?</a>}
              </div>
              <div className="relative">
                <Input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-black/40 border-white/10 rounded-xl h-12 pr-10 focus:ring-[#0E8A6E]" 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-[#1DC99A] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <Label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Confirm Password</Label>
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-black/40 border-white/10 rounded-xl h-12 focus:ring-[#0E8A6E]" 
                />
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-12 rounded-full bg-gradient-to-r from-[#D4A843] to-[#B8860B] hover:scale-[1.02] transition-transform text-[#040F0A] font-extrabold text-sm tracking-wide shadow-xl shadow-[#D4A843]/20"
              disabled={isLoading}
            >
              {isLoading ? "PROCESING..." : mode === 'login' ? "SIGN IN →" : "CREATE ACCOUNT →"}
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-[#0E8A6E]/10 flex flex-col items-center gap-4">
            <div className="flex items-center gap-6 text-[11px] text-white/20 tracking-widest font-medium uppercase">
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> SECURE</span>
              <span>•</span>
              <span>HIPAA READY</span>
              <span>•</span>
              <span>ENCRYPTED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
