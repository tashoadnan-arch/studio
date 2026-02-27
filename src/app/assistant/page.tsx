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
      <div className="max-w-4xl mx-auto w-full flex flex-col h-[75vh]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2 text-foreground">
              <Stethoscope className="h-8 w-8 text-primary" />
              Pharma Doctor AI
            </h1>
            <p className="text-muted-foreground text-sm">Official Clinical Consultation Agent</p>
          </div>
          <Button variant="outline" size="sm" onClick={clearChat} className="rounded-full gap-2 hover:bg-primary/5 transition-colors">
            <RefreshCcw className="h-4 w-4" />
            Reset Chat
          </Button>
        </div>

        <Card className="flex-1 flex flex-col overflow-hidden bg-white/50 backdrop-blur-md rounded-3xl border-muted/50 shadow-2xl relative">
          <CardHeader className="border-b bg-white/80 p-6 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold">Pharmacist AI Online</p>
                  <p className="text-[10px] text-green-500 font-bold flex items-center gap-1 uppercase tracking-tighter">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    Verified Protocol Active
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="bg-primary/5 text-primary border-none font-black text-[10px] tracking-widest px-3">
                <ShieldCheck className="h-3 w-3 mr-1" />
                SECURE
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-transparent to-primary/5">
            {messages.length === 1 && !isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pb-4 animate-in fade-in duration-500">
                {STARTER_QUERIES.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(query.text)}
                    className="p-4 bg-white hover:bg-primary hover:text-white rounded-2xl border border-muted text-left transition-all group shadow-sm hover:shadow-md"
                  >
                    <query.icon className="h-5 w-5 mb-2 text-primary group-hover:text-white" />
                    <p className="text-xs font-bold leading-tight">{query.text}</p>
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <Avatar className="h-8 w-8 shrink-0 shadow-sm">
                  {msg.role === "assistant" ? (
                    <AvatarFallback className="bg-primary text-white">
                      <Sparkles className="h-4 w-4" />
                    </AvatarFallback>
                  ) : (
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  )}
                </Avatar>
                <div className={`flex flex-col space-y-1 max-w-[80%] ${msg.role === "user" ? "items-end" : ""}`}>
                  <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                    msg.role === "assistant" 
                    ? "bg-white text-foreground rounded-tl-none border border-muted/50 font-sans" 
                    : "bg-primary text-white rounded-tr-none font-medium"
                  }`}>
                    {msg.content}
                  </div>
                  <span className="text-[9px] text-muted-foreground font-bold opacity-60 px-1">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-white/80 p-4 rounded-2xl rounded-tl-none border border-muted/50 shadow-sm">
                  <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce" />
                  </div>
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="p-6 border-t bg-white/80 z-10">
            <form 
              className="flex w-full items-center gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
            >
              <Input
                placeholder="Describe your symptoms..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-white h-14 rounded-2xl px-6 text-sm border-muted focus-visible:ring-primary/20 shadow-inner"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!input.trim() || isLoading}
                className="h-14 w-14 bg-primary text-white hover:bg-primary/90 rounded-2xl shadow-xl shadow-primary/20 transition-transform active:scale-95"
              >
                <Send className="h-6 w-6" />
              </Button>
            </form>
          </CardFooter>
        </Card>

        <div className="mt-6 flex flex-col md:flex-row gap-4">
          <div className="flex-1 bg-amber-50/50 p-4 rounded-2xl border border-amber-200/50 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest mb-1">Safety Disclaimer</p>
              <p className="text-[11px] text-amber-700 leading-tight">Pharma Doctor matches symptoms against our 20-item clinical inventory. Emergency? Call 000 immediately.</p>
            </div>
          </div>
          <div className="flex-1 bg-primary/5 p-4 rounded-2xl border border-primary/10 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
            <div>
              <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Clinical Protocol</p>
              <p className="text-[11px] text-primary/80 leading-tight">Your data is secured with bank-grade encryption and pharmacist oversight.</p>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  )
}
