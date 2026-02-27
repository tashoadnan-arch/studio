
"use client"

import { useState, useRef, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageSquare, Send, Sparkles, User, Info, AlertCircle } from "lucide-react"
import { patientMedicationInfoAssistant } from "@/ai/flows/patient-medication-info-assistant"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Initialize with a welcome message on client mount to avoid hydration mismatch with new Date()
    setMessages([
      {
        role: "assistant",
        content: "Hello! I'm your AI Pharmacy Assistant. I can help you with medication dosages, potential side effects, and interaction information. What can I help you with today?",
        timestamp: new Date()
      }
    ])
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const response = await patientMedicationInfoAssistant({ question: input })
      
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
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Shell>
      <div className="h-full flex flex-col space-y-6 animate-in fade-in duration-500 max-h-[calc(100vh-160px)]">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-primary" />
            AI Pharmacist Assistant
          </h1>
          <p className="text-muted-foreground mt-1">Get instant answers to medication-related questions.</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 flex-1 min-h-0">
          <Card className="lg:col-span-3 border-none shadow-sm flex flex-col overflow-hidden">
            <CardHeader className="border-b bg-muted/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base font-bold">Conversational Support</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    AI Agent Online
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                  <Avatar className="h-8 w-8 shrink-0">
                    {msg.role === "assistant" ? (
                      <AvatarImage src="" /> // Use custom icon or empty
                    ) : (
                      <AvatarImage src="https://picsum.photos/seed/user/100/100" />
                    )}
                    <AvatarFallback className={msg.role === "assistant" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}>
                      {msg.role === "assistant" ? <Sparkles className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`flex flex-col space-y-1 max-w-[80%] ${msg.role === "user" ? "items-end" : ""}`}>
                    <div className={`px-4 py-2 rounded-2xl text-sm ${
                      msg.role === "assistant" 
                      ? "bg-secondary text-secondary-foreground rounded-tl-none" 
                      : "bg-primary text-primary-foreground rounded-tr-none"
                    }`}>
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-primary text-primary-foreground animate-pulse">
                      <Sparkles className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex space-x-2 p-4 bg-secondary rounded-2xl rounded-tl-none">
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="h-2 w-2 bg-primary/40 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="p-4 border-t bg-muted/10">
              <form 
                className="flex w-full items-center space-x-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSendMessage()
                }}
              >
                <Input
                  placeholder="Type your question here (e.g. side effects of Amoxicillin)..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 bg-white border-none shadow-sm h-12"
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={!input.trim() || isLoading}
                  className="h-12 w-12 bg-primary text-white hover:bg-primary/90 rounded-xl"
                >
                  <Send className="h-5 w-5" />
                </Button>
              </form>
            </CardFooter>
          </Card>

          <div className="space-y-6">
            <Card className="border-none shadow-sm bg-accent/10">
              <CardHeader>
                <div className="flex items-center gap-2 text-accent-foreground font-bold">
                  <Info className="h-5 w-5" />
                  <span>Safety Information</span>
                </div>
              </CardHeader>
              <CardContent className="text-sm space-y-3">
                <p>This AI provides general information based on clinical guidelines.</p>
                <div className="flex items-start gap-2 p-3 bg-white rounded-lg border border-accent/20">
                  <AlertCircle className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                  <p className="text-xs italic">Always consult with a licensed healthcare professional for medical diagnoses.</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-sm font-bold">Suggested Topics</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {[
                  "Common side effects of Metformin",
                  "Ibuprofen vs Acetaminophen",
                  "Lisinopril interactions",
                  "Proper dosage for Amoxicillin"
                ].map(topic => (
                  <Button 
                    key={topic} 
                    variant="outline" 
                    size="sm" 
                    className="text-[11px] h-auto py-1 px-2 whitespace-normal text-left"
                    onClick={() => setInput(topic)}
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
