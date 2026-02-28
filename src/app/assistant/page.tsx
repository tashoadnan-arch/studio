
"use client"

import { useState, useRef, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Sparkles, User, AlertCircle, RefreshCcw, ShieldCheck, Stethoscope, Pill, Thermometer, Wind, ShoppingCart } from "lucide-react"
import { patientMedicationInfoAssistant } from "@/ai/flows/patient-medication-info-assistant"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useFirestore, useUser, addDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase"
import { collection, doc, increment } from "firebase/firestore"
import { medicines as allMedicines } from "@/lib/inventory-data"
import { useLanguage } from "@/context/language-context"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const STARTER_QUERIES = [
  { text: "Dry cough & fatigue", icon: Wind },
  { text: "Allergy symptoms", icon: Pill },
  { text: "Fever relief", icon: Thermometer },
]

export default function AssistantPage() {
  const { toast } = useToast()
  const { user } = useUser()
  const db = useFirestore()
  const { t } = useLanguage()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [grandTotal, setGrandTotal] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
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
  }, [messages, isLoading])

  // Extract grand total from assistant message to show purchase button
  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (lastMessage?.role === "assistant") {
      const match = lastMessage.content.match(/GRAND TOTAL: \$([0-9.]+)/)
      if (match) {
        setGrandTotal(match[1])
      } else {
        setGrandTotal(null)
      }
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

  const handlePurchase = () => {
    if (!user || !db) return;

    const total = parseFloat(grandTotal || "0");
    const lastAiMessage = messages.filter(m => m.role === "assistant").pop();
    
    // Parse items from the AI message
    const rawItems = lastAiMessage?.content.split('\n')
      .filter(l => l.includes('Medicine'))
      .map(l => l.replace(/Medicine \d+:|Medicine:/, '').trim()) || [];

    // Create a real order in Firestore
    const ordersRef = collection(db, 'patients', user.uid, 'orders');
    const orderData = {
      patientId: user.uid,
      customerName: user.displayName || "Dr. Sarah Smith",
      orderDate: new Date().toISOString(),
      status: "Processing",
      totalAmount: total,
      items: rawItems,
      source: "AI Assistant"
    };

    addDocumentNonBlocking(ordersRef, orderData);

    // Functionality: Deduct stock from Firestore for each item purchased
    rawItems.forEach(itemString => {
      // Clean up the string to find a matching medicine name
      const cleanName = itemString.split('(')[0].trim().toLowerCase();
      const medMatch = allMedicines.find(m => cleanName.includes(m.name.toLowerCase()) || m.name.toLowerCase().includes(cleanName));
      
      if (medMatch) {
        const medRef = doc(db, 'medicines', medMatch.id);
        // Use non-blocking update to decrement stock by 1
        updateDocumentNonBlocking(medRef, {
          stock: increment(-1),
          lastUpdated: new Date().toISOString()
        });
      }
    });

    toast({
      title: "Order Processed",
      description: `Stock has been updated. Your order for $${grandTotal} has been sent for verification.`,
    })
    handleSendMessage("YES - Purchase Confirmed")
    setGrandTotal(null) // Hide purchase button after transaction
  }

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Hello! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?",
        timestamp: new Date()
      }
    ])
    setGrandTotal(null)
  }

  return (
    <Shell>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)] p-4 md:p-5 overflow-x-hidden w-full">
        {/* Header Section */}
        <div className="w-full max-w-[640px] flex items-center justify-between gap-4 mb-4 shrink-0">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2 text-foreground">
              <Stethoscope className="h-5 w-5 md:h-6 md:w-6 text-primary" />
              {t('assistant_title')}
            </h1>
            <p className="text-muted-foreground text-[10px] md:text-xs">{t('assistant_desc')}</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={clearChat} 
            className="rounded-full gap-2 h-8 text-[10px] md:text-xs border-muted-foreground/20"
          >
            <RefreshCcw className="h-3 w-3" />
            {t('assistant_reset')}
          </Button>
        </div>

        {/* Main Chat Workstation */}
        <Card className="box-border w-full max-w-[640px] h-auto max-h-[90vh] flex flex-col overflow-hidden border-muted/60 shadow-2xl bg-white/95 rounded-2xl">
          <CardHeader className="border-b bg-white/95 p-3 md:p-4 z-10 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 md:gap-3">
                <div className="h-7 w-7 md:h-8 md:w-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                  <Sparkles className="h-3 w-3 md:h-4 md:w-4" />
                </div>
                <div>
                  <p className="text-[10px] md:text-xs font-black tracking-tight uppercase">Pharmacist AI Online</p>
                  <p className="text-[8px] md:text-[9px] text-green-600 font-bold flex items-center gap-1 uppercase tracking-widest">
                    <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />
                    Verified Protocol Active
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="bg-primary/10 text-primary border-none font-black text-[8px] md:text-[9px] tracking-widest px-2 py-1">
                <ShieldCheck className="h-2 w-2 mr-1" />
                SECURE
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent 
            ref={scrollRef} 
            className="h-[320px] max-h-[320px] overflow-y-auto overflow-x-hidden p-4 md:p-6 space-y-4 bg-gradient-to-b from-transparent to-primary/5 scroll-smooth"
          >
            {messages.length === 1 && !isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pb-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {STARTER_QUERIES.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(query.text)}
                    className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-primary hover:text-white rounded-lg border border-muted/60 text-left transition-all group shadow-sm text-[10px] md:text-xs font-bold"
                  >
                    <query.icon className="h-3 w-3 text-primary group-hover:text-white" />
                    {query.text}
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 md:gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                <Avatar className="h-8 w-8 md:h-9 md:w-9 shrink-0 shadow-md">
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
                <div className={`flex flex-col space-y-1 max-w-[85%] ${msg.role === "user" ? "items-end" : ""}`}>
                  <div className={cn(
                    "px-4 py-3 rounded-2xl text-[12px] sm:text-xs md:text-sm leading-relaxed shadow-sm whitespace-pre-wrap",
                    msg.role === "assistant" 
                    ? "bg-white text-foreground rounded-tl-none border border-muted/30" 
                    : "bg-primary text-white rounded-tr-none font-medium"
                  )}>
                    {msg.content}
                  </div>
                  <span className="text-[8px] md:text-[9px] text-muted-foreground font-bold opacity-60 px-1 uppercase tracking-widest">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3 md:gap-4">
                <Avatar className="h-8 w-8 md:h-9 md:w-9 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-white/80 px-4 py-3 rounded-2xl rounded-tl-none border border-muted/30 shadow-sm">
                  <div className="flex gap-2">
                    <div className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="h-1.5 w-1.5 bg-primary/40 rounded-full animate-bounce" />
                  </div>
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="p-4 md:p-6 border-t bg-white shrink-0 mt-auto">
            <form 
              className="flex w-full items-center gap-3"
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
            >
              <Input
                placeholder={t('assistant_placeholder')}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-muted/30 h-10 md:h-12 rounded-xl px-4 text-[12px] md:text-sm border-none focus-visible:ring-primary/20 shadow-inner"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!input.trim() || isLoading}
                className="h-10 w-10 md:h-12 md:w-12 bg-primary text-white hover:bg-primary/90 rounded-xl shadow-lg transition-transform active:scale-95 shrink-0"
              >
                <Send className="h-4 w-4 md:h-5 md:w-5" />
              </Button>
            </form>
          </CardFooter>
        </Card>

        {/* Dynamic Purchase Button */}
        {grandTotal && (
          <div className="w-full max-w-[640px] mt-4 animate-in slide-in-from-top-2 duration-300">
            <Button 
              onClick={handlePurchase}
              className="w-full h-14 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-lg shadow-xl shadow-green-600/20 gap-3"
            >
              <ShoppingCart className="h-5 w-5" />
              Purchase & Confirm Order — ${grandTotal}
            </Button>
          </div>
        )}

        {/* Footer Disclaimers */}
        <div className="w-full max-w-[640px] flex flex-col md:flex-row gap-4 md:gap-8 mt-6 pb-2 shrink-0">
          <div className="flex-1 bg-amber-50/70 p-4 rounded-xl border border-amber-200/40 flex items-start gap-3">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[9px] font-black text-amber-800 uppercase tracking-widest mb-1">Safety Disclaimer</p>
              <p className="text-[10px] text-amber-700 leading-snug">Pharma Doctor matches symptoms against our verified clinical inventory. Emergency? Call 000 immediately.</p>
            </div>
          </div>
          <div className="flex-1 bg-primary/5 p-4 rounded-xl border border-primary/10 flex items-start gap-3">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-[9px] font-black text-primary uppercase tracking-widest mb-1">Clinical Protocol</p>
              <p className="text-[10px] text-primary/80 leading-snug">Your data is secured with bank-grade encryption and licensed pharmacist oversight.</p>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  )
}
