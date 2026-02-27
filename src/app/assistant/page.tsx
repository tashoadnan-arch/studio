"use client"

import { useState, useRef, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Send, Sparkles, User, AlertCircle, RefreshCcw, ShieldCheck, Stethoscope, Pill, Thermometer, Wind } from "lucide-react"
import { patientMedicationInfoAssistant } from "@/ai/flows/patient-medication-info-assistant"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const STARTER_QUERIES = [
  { text: "I have a dry cough and fatigue", icon: Wind },
  { text: "My allergies are acting up", icon: Pill },
  { text: "What's good for a fever?", icon: Thermometer },
]

export default function AssistantPage() {
  const { toast } = useToast()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Exact greeting as required by the clinical protocol
    setMessages([
      {
        role: "assistant",
        content: "Hello! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?",
        timestamp: new Date()
      }
    ])
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = async (text?: string) => {
    const messageText = text || input
    if (!messageText.trim() || isLoading) return

    const userMessage: Message = {
      role: "user",
      content: messageText,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const history = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' as const : 'user' as const,
        content: m.content
      }))

      const response = await patientMedicationInfoAssistant({ 
        question: messageText,
        history 
      })
      
      const aiMessage: Message = {
        role: "assistant",
        content: response.answer,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aiMessage])

      if (response.answer.includes("✅ Order confirmed")) {
        toast({
          title: "Clinical Order Processed",
          description: "Your medication delivery has been successfully scheduled.",
        })
      }
    } catch (error) {
      const errorMessage: Message = {
        role: "assistant",
        content: "I apologize, but I encountered an error in the clinical protocol. Please try again or visit our nearest pharmacy branch.",
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
      toast({
        variant: "destructive",
        title: "Clinical Protocol Error",
        description: "Failed to connect to the Pharma Doctor agent."
      })
    } finally {
      setIsLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Hello! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?",
        timestamp: new Date()
      }
    ])
  }

  return (
    <Shell>
      <div className="h-[calc(100vh-140px)] flex flex-col space-y-4 animate-in fade-in duration-700">
        <div className="flex items-center justify-between px-2">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2 text-foreground">
              <Stethoscope className="h-8 w-8 text-primary" />
              Pharma Doctor AI Agent
            </h1>
            <p className="text-muted-foreground">Clinical Consultation & Medication Matching</p>
          </div>
          <Button variant="outline" size="sm" onClick={clearChat} className="rounded-full gap-2 border-primary/20 hover:bg-primary/5 shadow-sm">
            <RefreshCcw className="h-4 w-4" />
            Restart Consultation
          </Button>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 flex-1 min-h-0">
          <Card className="lg:col-span-3 border-none shadow-2xl flex flex-col overflow-hidden bg-white/70 backdrop-blur-xl rounded-[2.5rem]">
            <CardHeader className="border-b bg-primary/5 py-5 px-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold">Pharmacist Online</CardTitle>
                    <CardDescription className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      Protocol Active
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none py-1.5 px-4 font-bold tracking-tight">
                  <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                  SECURE PROTOCOL
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth bg-gradient-to-b from-transparent to-primary/5">
              {messages.length === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-8 animate-in slide-in-from-bottom-4 duration-1000">
                  {STARTER_QUERIES.map((query, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(query.text)}
                      className="p-5 bg-white/90 hover:bg-primary hover:text-white rounded-2xl border border-muted text-left transition-all group shadow-sm hover:shadow-lg hover:-translate-y-1"
                    >
                      <query.icon className="h-6 w-6 mb-3 text-primary group-hover:text-white" />
                      <p className="text-sm font-bold">{query.text}</p>
                    </button>
                  ))}
                </div>
              )}

              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <Avatar className="h-10 w-10 shrink-0 shadow-md border-2 border-white">
                    {msg.role === "assistant" ? (
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Sparkles className="h-5 w-5" />
                      </AvatarFallback>
                    ) : (
                      <AvatarImage src="https://picsum.photos/seed/user-consult/100/100" />
                    )}
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      <User className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className={`flex flex-col space-y-2 max-w-[85%] ${msg.role === "user" ? "items-end" : ""}`}>
                    <div className={`px-6 py-4 rounded-3xl text-[14px] leading-relaxed shadow-sm whitespace-pre-wrap ${
                      msg.role === "assistant" 
                      ? "bg-white text-foreground rounded-tl-none border border-muted font-mono" 
                      : "bg-primary text-primary-foreground rounded-tr-none font-sans font-medium"
                    }`}>
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest px-2">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <Avatar className="h-10 w-10 shrink-0 shadow-sm">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      <Sparkles className="h-5 w-5 animate-spin" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex space-x-2 p-5 bg-white border border-muted rounded-3xl rounded-tl-none shadow-sm">
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="p-8 border-t bg-white/50 backdrop-blur-sm">
              <form 
                className="flex w-full items-center space-x-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSendMessage()
                }}
              >
                <Input
                  placeholder="Describe your symptoms (e.g., acid reflux, dry cough)..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 bg-white border-none shadow-xl h-16 rounded-[1.5rem] px-8 text-base focus-visible:ring-primary/30"
                  disabled={isLoading}
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={!input.trim() || isLoading}
                  className="h-16 w-16 bg-primary text-white hover:bg-primary/90 rounded-[1.5rem] shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Send className="h-7 w-7" />
                </Button>
              </form>
            </CardFooter>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-lg bg-accent/5 rounded-[2rem] overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-accent-foreground font-black uppercase text-[10px] tracking-widest">
                  <AlertCircle className="h-4 w-4" />
                  <span>Safety Protocol</span>
                </div>
              </CardHeader>
              <CardContent className="text-xs leading-relaxed text-muted-foreground space-y-4">
                <p>Pharma Doctor provides clinical matching across our verified 20-item pharmaceutical inventory.</p>
                <div className="p-4 bg-white/60 rounded-2xl border border-accent/20 italic font-medium">
                  "Emergency? Call 000 or visit your nearest ER immediately."
                </div>
                <p className="opacity-70">Always consult with a human doctor for a formal diagnosis before medication use.</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg bg-primary/5 rounded-[2rem] overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-primary font-black uppercase text-[10px] tracking-widest">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Inventory Match</span>
                </div>
              </CardHeader>
              <CardContent className="text-[11px] text-muted-foreground">
                <p>Matching symptoms against our verified clinical repository including Amoxicillin, Ibuprofen, and 18 other essentials.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  )
}
