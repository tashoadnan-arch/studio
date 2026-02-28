
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useUser, initiateEmailSignIn, initiateEmailSignUp } from "@/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Eye, EyeOff, ShieldCheck, Pill } from "lucide-react"
import { cn } from "@/lib/utils"

export default function LoginPage() {
  const auth = useAuth()
  const { user } = useUser()
  const router = useRouter()
  const { toast } = useToast()
  
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  useEffect(() => {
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
    toast({ title: "Authenticating", description: "Verifying credentials..." })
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
    toast({ title: "Creating Account", description: "Provisioning your workstation..." })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 md:p-8">
      <div className="fixed inset-0 pointer-events-none z-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,var(--primary)_0%,transparent_50%)]" />
      </div>

      <Card className="w-full max-w-[450px] relative z-10 border-none shadow-2xl bg-card/50 backdrop-blur-xl rounded-3xl overflow-hidden">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-xl shadow-primary/20 rotate-3">
              <Pill className="h-8 w-8 text-white -rotate-3" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold tracking-tight">
            Pharma<span className="text-accent">CorTex</span>
          </CardTitle>
          <CardDescription className="text-muted-foreground font-medium">
            {mode === 'login' ? "Welcome back to your clinical workstation" : "Create your professional pharmacy account"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex bg-muted/30 p-1.5 rounded-2xl mb-8">
            <button
              onClick={() => setMode('login')}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-xs font-black transition-all tracking-widest uppercase",
                mode === 'login' ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode('register')}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-xs font-black transition-all tracking-widest uppercase",
                mode === 'register' ? "bg-white text-primary shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              New User
            </button>
          </div>

          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-5">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">First Name</Label>
                  <Input 
                    placeholder="Sarah" 
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="bg-white/50 border-none h-12 rounded-xl focus-visible:ring-primary/20" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Last Name</Label>
                  <Input 
                    placeholder="Smith" 
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="bg-white/50 border-none h-12 rounded-xl focus-visible:ring-primary/20" 
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Email Address</Label>
              <Input 
                type="email" 
                placeholder="sarah.smith@pharmacy.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/50 border-none h-12 rounded-xl focus-visible:ring-primary/20" 
              />
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Password</Label>
              <div className="relative">
                <Input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/50 border-none h-12 pr-10 rounded-xl focus-visible:ring-primary/20" 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Confirm Password</Label>
                <Input 
                  type="password" 
                  placeholder="••••••••" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-white/50 border-none h-12 rounded-xl focus-visible:ring-primary/20" 
                />
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/20 transition-transform active:scale-[0.98]"
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : mode === 'login' ? "Sign In →" : "Create Account →"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-4 border-t bg-muted/20 p-6">
          <div className="flex items-center gap-6 text-[10px] text-muted-foreground font-black uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3 text-primary" /> Secure</span>
            <span>•</span>
            <span>Licensed Platform</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
