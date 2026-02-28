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
    // Initializing the chatbot with the mandatory clinical protocol greeting
    setMessages([
      {
        role: "assistant",
        content: "Hello! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?",
        timestamp: new Date()
      }
    ])
  }, [])

  useEffect(() => {
    // Ensuring the view scrolls to the latest message
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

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
          title: "Order Processed",
          description: "Your clinical medication matching is successful.",
        })
      }
    } catch (error) {
      const errorMessage: Message = {
        role: "assistant",
        content: "I apologize, but I encountered an error. Please try again or visit our pharmacy.",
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
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-8 pb-10">
        {/* Header Section with Responsive Sizing */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-1 shrink-0">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2 text-foreground">
              <Stethoscope className="h-6 w-6 md:h-8 md:w-8 text-primary" />
              Pharma Doctor AI
            </h1>
            <p className="text-muted-foreground text-xs md:text-sm">Official Clinical Consultation Agent</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearChat} 
            className="rounded-full gap-2 hover:bg-primary/5 transition-colors text-xs md:text-sm w-full sm:w-auto border-muted-foreground/20"
          >
            <RefreshCcw className="h-3 w-3 md:h-4 md:w-4" />
            Reset Consultation
          </Button>
        </div>

        {/* Main Chat Workstation */}
        <Card className="flex flex-col overflow-hidden bg-white/90 backdrop-blur-xl rounded-2xl md:rounded-[2.5rem] border-muted/60 shadow-2xl relative min-h-[700px] md:h-[800px]">
          <CardHeader className="border-b bg-white/95 p-3 md:p-4 z-10 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                  <Sparkles className="h-4 w-4 md:h-5 md:w-5" />
                </div>
                <div>
                  <p className="text-xs md:text-sm font-black tracking-tight">Pharmacist AI Online</p>
                  <p className="text-[9px] md:text-[10px] text-green-600 font-bold flex items-center gap-1.5 uppercase tracking-widest">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    Verified Protocol Active
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="hidden xs:flex bg-primary/10 text-primary border-none font-black text-[9px] md:text-[10px] tracking-widest px-2 md:px-3 py-1">
                <ShieldCheck className="h-3 w-3 mr-1 md:mr-1.5" />
                SECURE
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent 
            ref={scrollRef} 
            className="flex-1 overflow-y-auto p-4 md:p-12 space-y-12 md:space-y-16 bg-gradient-to-b from-transparent to-primary/5 scroll-smooth"
          >
            {messages.length === 1 && !isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 pb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {STARTER_QUERIES.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(query.text)}
                    className="p-6 md:p-10 bg-white hover:bg-primary hover:text-white rounded-xl md:rounded-[3rem] border border-muted/60 text-left transition-all group shadow-sm hover:shadow-2xl active:scale-95 border-none"
                  >
                    <query.icon className="h-6 w-6 md:h-8 md:w-8 mb-4 md:mb-6 text-primary group-hover:text-white" />
                    <p className="text-xs md:text-base font-black leading-tight">{query.text}</p>
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 md:gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <Avatar className="h-10 w-10 md:h-14 md:w-14 shrink-0 shadow-md">
                  {msg.role === "assistant" ? (
                    <AvatarFallback className="bg-primary text-white">
                      <Sparkles className="h-5 w-5 md:h-7 md:w-7" />
                    </AvatarFallback>
                  ) : (
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      <User className="h-5 w-5 md:h-7 md:w-7" />
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className={`flex flex-col space-y-2 max-w-[88%] md:max-w-[80%] ${msg.role === "user" ? "items-end" : ""}`}>
                  <div className={`px-6 py-5 md:px-10 md:py-8 rounded-xl md:rounded-[2.5rem] text-sm md:text-lg leading-relaxed shadow-sm whitespace-pre-wrap ${
                    msg.role === "assistant" 
                    ? "bg-white text-foreground rounded-tl-none border border-muted/30 font-sans" 
                    : "bg-primary text-white rounded-tr-none font-medium"
                  }`}>
                    {msg.content}
                  </div>
                  <span className="text-[10px] md:text-xs text-muted-foreground font-black opacity-60 px-3 uppercase tracking-widest">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-4 md:gap-6">
                <Avatar className="h-10 w-10 md:h-14 md:w-14 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <Sparkles className="h-5 w-5 md:h-7 md:w-7 animate-pulse" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-white/80 p-6 md:p-10 rounded-xl md:rounded-[2.5rem] rounded-tl-none border border-muted/30 shadow-sm">
                  <div className="flex gap-2">
                    <div className="h-2 w-2 md:h-3 md:w-3 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="h-2 w-2 md:h-3 md:w-3 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="h-2 w-2 md:h-3 md:w-3 bg-primary/40 rounded-full animate-bounce" />
                  </div>
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="p-6 md:p-12 border-t bg-white shrink-0">
            <form 
              className="flex w-full items-center gap-4 md:gap-8"
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
            >
              <Input
                placeholder="Describe your symptoms for the AI pharmacist..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-muted/30 h-16 md:h-24 rounded-xl md:rounded-[3rem] px-8 md:px-12 text-sm md:text-xl border-none focus-visible:ring-primary/20 shadow-inner"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!input.trim() || isLoading}
                className="h-16 w-16 md:h-24 md:w-24 bg-primary text-white hover:bg-primary/90 rounded-xl md:rounded-[3rem] shadow-2xl shadow-primary/30 transition-transform active:scale-95 shrink-0"
              >
                <Send className="h-8 w-8 md:h-12 md:w-12" />
              </Button>
            </form>
          </CardFooter>
        </Card>

        {/* Desktop Footer Disclaimers */}
        <div className="flex flex-col md:flex-row gap-4 md:gap-8 pb-2 shrink-0">
          <div className="flex-1 bg-amber-50/70 p-5 md:p-8 rounded-xl md:rounded-[2rem] border border-amber-200/40 flex items-start gap-4 md:gap-6">
            <AlertCircle className="h-6 w-6 md:h-8 md:w-8 text-amber-600 shrink-0 mt-1" />
            <div>
              <p className="text-[11px] md:text-xs font-black text-amber-800 uppercase tracking-widest mb-1.5 md:mb-2">Safety Disclaimer</p>
              <p className="text-xs md:text-sm text-amber-700 leading-snug">Pharma Doctor matches symptoms against our verified clinical inventory. Emergency? Call 000 immediately.</p>
            </div>
          </div>
          <div className="flex-1 bg-primary/5 p-5 md:p-8 rounded-xl md:rounded-[2rem] border border-primary/10 flex items-start gap-4 md:gap-6">
            <ShieldCheck className="h-6 w-6 md:h-8 md:w-8 text-primary shrink-0 mt-1" />
            <div>
              <p className="text-[11px] md:text-xs font-black text-primary uppercase tracking-widest mb-1.5 md:mb-2">Clinical Protocol</p>
              <p className="text-xs md:text-sm text-primary/80 leading-snug">Your data is secured with bank-grade encryption and licensed pharmacist oversight.</p>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  )
}
