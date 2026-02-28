
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useUser, initiateEmailSignIn, initiateEmailSignUp } from "@/firebase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Eye, EyeOff, ShieldCheck, Pill, Loader2 } from "lucide-react"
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
      router.push("/assistant")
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
      .catch((error: any) => {
        setIsLoading(false)
        let message = "Invalid email or password."
        if (error.code === 'auth/user-not-found') message = "Account not found. Please register first."
        toast({ variant: "destructive", title: "Sign In Failed", description: message })
      })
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
      .catch((error: any) => {
        setIsLoading(false)
        toast({ variant: "destructive", title: "Registration Failed", description: error.message })
      })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 md:p-8">
      <Card className="w-full max-w-[450px] border-none shadow-2xl bg-card/50 backdrop-blur-xl rounded-3xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
              <Pill className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold">Pharma<span className="text-accent">CorTex</span></CardTitle>
          <CardDescription>Clinical Workstation Access</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex bg-muted/30 p-1 rounded-2xl mb-8" suppressHydrationWarning>
            <button 
              onClick={() => { setMode('login'); setIsLoading(false); }} 
              className={cn("flex-1 py-2 rounded-xl text-xs font-bold transition-all", mode === 'login' ? "bg-white shadow-sm" : "hover:bg-white/50")}
              suppressHydrationWarning
            >
              Sign In
            </button>
            <button 
              onClick={() => { setMode('register'); setIsLoading(false); }} 
              className={cn("flex-1 py-2 rounded-xl text-xs font-bold transition-all", mode === 'register' ? "bg-white shadow-sm" : "hover:bg-white/50")}
              suppressHydrationWarning
            >
              Register
            </button>
          </div>
          <form onSubmit={mode === 'login' ? handleLogin : handleRegister} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <Input placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={isLoading} suppressHydrationWarning />
                <Input placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={isLoading} suppressHydrationWarning />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email"
                type="email" 
                placeholder="admin@pharmacortex.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                disabled={isLoading}
                suppressHydrationWarning
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input 
                  id="password"
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  disabled={isLoading}
                  suppressHydrationWarning
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                  suppressHydrationWarning
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {mode === 'register' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input 
                  id="confirmPassword"
                  type="password" 
                  placeholder="••••••••" 
                  value={confirmPassword} 
                  onChange={(e) => setConfirmPassword(e.target.value)} 
                  disabled={isLoading}
                  suppressHydrationWarning
                />
              </div>
            )}
            <Button type="submit" className="w-full h-12 rounded-xl shadow-lg transition-all active:scale-[0.98]" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Authenticating...
                </>
              ) : mode === 'login' ? "Sign In" : "Register Account"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-xs text-muted-foreground">
          <ShieldCheck className="h-3 w-3 mr-1" /> Licensed Digital Platform
        </CardFooter>
      </Card>
    </div>
  )
}
