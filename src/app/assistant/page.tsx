"use client"

import { useState, useRef, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageSquare, Send, Sparkles, User, Info, AlertCircle, RefreshCcw } from "lucide-react"
import { patientMedicationInfoAssistant } from "@/ai/flows/patient-medication-info-assistant"
import { useToast } from "@/hooks/use-toast"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export default function AssistantPage() {
  const { toast } = useToast()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Initial greeting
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
      // Map history for Genkit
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
    } catch (error) {
      const errorMessage: Message = {
        role: "assistant",
        content: "I apologize, but I encountered an error while processing your request. Please try again or consult with our lead pharmacist.",
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
      toast({
        variant: "destructive",
        title: "Assistant Error",
        description: "Failed to communicate with the AI pharmacist."
      })
    } finally {
      setIsLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Hello again! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?",
        timestamp: new Date()
      }
    ])
  }

  return (
    <Shell>
      <div className="h-full flex flex-col space-y-6 animate-in fade-in duration-500 max-h-[calc(100vh-160px)]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-7 w-7 text-primary" />
              Pharma Doctor AI
            </h1>
            <p className="text-muted-foreground mt-1">AI-Powered digital pharmacy consultation.</p>
          </div>
          <Button variant="outline" size="sm" onClick={clearChat} className="rounded-full gap-2">
            <RefreshCcw className="h-4 w-4" />
            Reset Consultation
          </Button>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 flex-1 min-h-0">
          <Card className="lg:col-span-3 border-none shadow-sm flex flex-col overflow-hidden bg-white/50 backdrop-blur-sm rounded-[2rem]">
            <CardHeader className="border-b bg-primary/5 py-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold">Clinical Support</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                    Doctor Sarah's AI Assistant
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <Avatar className="h-9 w-9 shrink-0 shadow-sm border border-muted">
                    {msg.role === "assistant" ? (
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Sparkles className="h-4 w-4" />
                      </AvatarFallback>
                    ) : (
                      <AvatarImage src="https://picsum.photos/seed/user/100/100" />
                    )}
                    <AvatarFallback className="bg-muted text-muted-foreground">
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className={`flex flex-col space-y-1.5 max-w-[85%] ${msg.role === "user" ? "items-end" : ""}`}>
                    <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                      msg.role === "assistant" 
                      ? "bg-white text-foreground rounded-tl-none border border-muted" 
                      : "bg-primary text-primary-foreground rounded-tr-none"
                    }`}>
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <Avatar className="h-9 w-9 shrink-0 shadow-sm border border-muted">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      <Sparkles className="h-4 w-4 animate-spin-slow" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex space-x-2 p-4 bg-white border border-muted rounded-2xl rounded-tl-none shadow-sm">
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="p-6 border-t bg-muted/5">
              <form 
                className="flex w-full items-center space-x-3"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSendMessage()
                }}
              >
                <Input
                  placeholder="Describe your symptoms (e.g., I have a persistent cough)..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 bg-white border-none shadow-sm h-14 rounded-2xl px-6 focus-visible:ring-primary/20"
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={!input.trim() || isLoading}
                  className="h-14 w-14 bg-primary text-white hover:bg-primary/90 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                >
                  <Send className="h-6 w-6" />
                </Button>
              </form>
            </CardFooter>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-accent/10 rounded-3xl overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-accent-foreground font-bold">
                  <Info className="h-5 w-5" />
                  <span>Safety Protocol</span>
                </div>
              </CardHeader>
              <CardContent className="text-xs space-y-3">
                <p>Pharma Doctor provides clinical matching based on our internal 53-item inventory.</p>
                <div className="flex items-start gap-2 p-3 bg-white/50 rounded-xl border border-accent/20">
                  <AlertCircle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                  <p className="italic text-muted-foreground">Always consult with a human doctor for formal diagnosis.</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-sm rounded-3xl overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Sample Queries</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {[
                  "I have a dry cough and sinus pain",
                  "Suggest something for seasonal allergies",
                  "I'm feeling very fatigued lately",
                  "What do you have for muscle pain?",
                  "I need help with sleep issues"
                ].map(topic => (
                  <Button 
                    key={topic} 
                    variant="ghost" 
                    size="sm" 
                    className="text-[11px] h-auto py-2.5 px-3 whitespace-normal text-left justify-start bg-muted/30 hover:bg-primary/5 hover:text-primary transition-colors rounded-xl border border-transparent hover:border-primary/20"
                    onClick={() => handleSendMessage(topic)}
                  >
                    {topic}
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Shell>
  )
}
