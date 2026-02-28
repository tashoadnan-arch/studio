'use client';

import { useState, useRef, useEffect, Suspense, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Send, Sparkles, User, AlertCircle, RefreshCcw, ShieldCheck, Stethoscope, Pill, Thermometer, Wind, ShoppingCart, Mic, MicOff, Flame, Activity, Zap, Loader2 } from "lucide-react"
import { patientMedicationInfoAssistant } from "@/ai/flows/patient-medication-info-assistant"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useFirestore, useUser, addDocumentNonBlocking, updateDocumentNonBlocking, useCollection, useMemoFirebase } from "@/firebase"
import { collection, doc, increment } from "firebase/firestore"
import { useLanguage } from "@/context/language-context"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

const STARTER_QUERIES = [
  { text: "Dry cough & fatigue", text_mr: "कोरडा खोकला आणि थकवा", icon: Wind },
  { text: "Allergy symptoms", text_mr: "ऍलर्जीची लक्षणे", icon: Pill },
  { text: "Fever relief", text_mr: "ताप आराम", icon: Thermometer },
  { text: "Acid reflux", text_mr: "ऍसिड रिफ्लक्स", icon: Flame },
  { text: "Muscle pain", text_mr: "स्नायू दुखणे", icon: Activity },
  { text: "Indigestion", text_mr: "अपचन", icon: Zap },
]

function AssistantContent() {
  const { toast } = useToast()
  const { user } = useUser()
  const db = useFirestore()
  const searchParams = useSearchParams()
  const { t, language } = useLanguage()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [grandTotal, setGrandTotal] = useState<string | null>(null)
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef<any>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Fetch live medicines to pass to AI
  const medicinesQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'medicines');
  }, [db]);

  const { data: inventoryData } = useCollection(medicinesQuery);

  useEffect(() => {
    const welcome = language === 'mr' 
      ? "नमस्कार! मी तुमचा फार्मा डॉक्टर आहे 👨‍⚕️ आज तुम्हाला कोणती लक्षणे किंवा आरोग्यविषयक चिंता जाणवत आहे?"
      : "Hello! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?"
    
    setMessages([
      {
        role: "assistant",
        content: welcome,
        timestamp: new Date()
      }
    ])

    const prefill = searchParams.get('prefill')
    if (prefill) {
      setInput(prefill)
    }
  }, [language, searchParams])

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = language === 'mr' ? 'mr-IN' : 'en-US'

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInput(prev => prev ? prev + ' ' + transcript : transcript)
        setIsListening(false)
      }

      recognitionRef.current.onerror = () => {
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    }
  }, [language])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (lastMessage?.role === "assistant") {
      const match = lastMessage.content.match(/(?:GRAND TOTAL|एकूण): \$([0-9.]+)/i)
      if (match) {
        setGrandTotal(match[1])
      } else {
        setGrandTotal(null)
      }
    }
  }, [messages])

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast({
        variant: "destructive",
        title: "Voice Not Supported",
        description: "Your browser does not support voice recognition."
      })
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
    } else {
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch (error) {
        console.error("Speech recognition start failed:", error)
        setIsListening(false)
      }
    }
  }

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
      const history = messages.slice(-5).map(m => ({
        role: m.role === 'assistant' ? 'model' as const : 'user' as const,
        content: m.content
      }))

      const response = await patientMedicationInfoAssistant({ 
        question: messageText,
        language: language,
        history,
        inventory: inventoryData?.map(m => ({
          name: m.name,
          price: m.price,
          stock: m.stock,
          category: m.category,
          id: m.id
        }))
      })
      
      const aiMessage: Message = {
        role: "assistant",
        content: response.answer,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error("Assistant send error:", error)
      const errorMsg = language === 'mr'
        ? "क्षमस्व, प्रणालीशी संपर्क साधताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा."
        : "I apologize, but I encountered an error connecting to the clinical engine. Please try again."
        
      const errorMessage: Message = {
        role: "assistant",
        content: errorMsg,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
      toast({
        variant: "destructive",
        title: "Clinical System Error",
        description: "Failed to establish a secure link with Pharma Doctor AI."
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePurchase = () => {
    if (!user || !db || !inventoryData) {
      toast({ title: "Authentication Required", description: "Please sign in to place orders." })
      return;
    }

    const total = parseFloat(grandTotal || "0");
    const lastAiMessage = messages.filter(m => m.role === "assistant").pop();
    
    // Improved regex to catch "Medicine: Name ($Price) x Qty units"
    const orderItems: { name: string, qty: number }[] = [];
    const lines = lastAiMessage?.content.split('\n') || [];
    
    lines.forEach(line => {
      const orderMatch = line.match(/(?:Medicine|औषध):\s*([^(]+)\s*\(\$([0-9.]+)\)\s*x\s*(\d+)\s*(?:units|नग)/i);
      if (orderMatch) {
        orderItems.push({
          name: orderMatch[1].trim(),
          qty: parseInt(orderMatch[3])
        });
      } else if (line.includes('Medicine') || line.includes('औषध')) {
        // Fallback for older format or if qty is missing
        const simpleMatch = line.replace(/Medicine \d+:|Medicine:|औषध \d+:|औषध:/, '').split('(')[0].trim();
        if (simpleMatch) {
          orderItems.push({ name: simpleMatch, qty: 1 });
        }
      }
    });

    if (orderItems.length === 0) {
      toast({ variant: "destructive", title: "Cart Empty", description: "No medications were detected in the AI prescription." })
      return;
    }

    const ordersRef = collection(db, 'patients', user.uid, 'orders');
    const orderData = {
      patientId: user.uid,
      customerName: user.displayName || "Patient User",
      orderDate: new Date().toISOString(),
      status: "Processing",
      totalAmount: total,
      items: orderItems.map(oi => `${oi.name} (x${oi.qty})`),
      source: "AI Assistant"
    };

    addDocumentNonBlocking(ordersRef, orderData);

    orderItems.forEach(oi => {
      const cleanName = oi.name.toLowerCase();
      const medMatch = inventoryData.find(m => {
        const nameEn = (m.name || "").toLowerCase();
        const nameMr = (m.name_mr || "").toLowerCase();
        return cleanName.includes(nameEn) || 
               nameEn.includes(cleanName) ||
               cleanName.includes(nameMr) ||
               nameMr.includes(cleanName);
      });
      
      if (medMatch) {
        const medRef = doc(db, 'medicines', medMatch.id);
        updateDocumentNonBlocking(medRef, {
          stock: increment(-oi.qty),
          lastUpdated: new Date().toISOString()
        });
      }
    });

    toast({
      title: language === 'mr' ? "ऑर्डर यशस्वीरित्या दिली गेली!" : "Order Successfully Placed!",
      description: `Stock adjusted for ${orderItems.length} items. Confirmation sent for $${total.toFixed(2)}.`,
    })
    
    handleSendMessage(language === 'mr' ? "खरेदी निश्चित केली आहे, धन्यवाद" : "Purchase confirmed, thank you")
    setGrandTotal(null)
  }

  const clearChat = () => {
    const welcome = language === 'mr' 
      ? "नमस्कार! मी तुमचा फार्मा डॉक्टर आहे 👨‍⚕️ आज तुम्हाला कोणती लक्षणे किंवा आरोग्यविषयक चिंता जाणवत आहे?"
      : "Hello! I'm your Pharma Doctor 👨‍⚕️ What symptoms or health concern are you experiencing today?"

    setMessages([
      {
        role: "assistant",
        content: welcome,
        timestamp: new Date()
      }
    ])
    setGrandTotal(null)
  }

  return (
    <Shell>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-140px)] p-4 md:p-5 overflow-x-hidden w-full">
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
            className="rounded-full gap-2 h-8 text-[10px] md:text-xs border-muted-foreground/20 hover:border-primary/50 transition-colors"
          >
            <RefreshCcw className="h-3 w-3" />
            {t('assistant_reset')}
          </Button>
        </div>

        <Card className="box-border w-full max-w-[640px] h-auto max-h-[90vh] flex flex-col overflow-hidden border-muted/60 shadow-2xl bg-white/95 rounded-2xl transition-all duration-300 hover:shadow-3xl hover:border-primary/20 group">
          <CardHeader className="border-b bg-white/95 p-3 md:p-4 z-10 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 md:gap-3">
                <div className="h-7 w-7 md:h-8 md:w-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                  <Sparkles className="h-3 w-3 md:h-4 md:w-4" />
                </div>
                <div>
                  <p className="text-[10px] md:text-xs font-black tracking-tight uppercase">
                    Pharmacist AI Online
                  </p>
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
            className="h-[400px] max-h-[400px] overflow-y-auto overflow-x-hidden p-4 md:p-6 space-y-4 bg-gradient-to-b from-transparent to-primary/5 scroll-smooth"
          >
            {messages.length === 1 && !isLoading && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-2 animate-in fade-in slide-in-from-bottom-4 duration-700">
                {STARTER_QUERIES.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(language === 'mr' ? query.text_mr : query.text)}
                    className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-primary hover:text-white rounded-lg border border-muted/60 text-left transition-all group shadow-sm text-[10px] md:text-xs font-bold"
                  >
                    <query.icon className="h-3 w-3 text-primary group-hover:text-white" />
                    {language === 'mr' ? query.text_mr : query.text}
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
                    "px-4 py-3 rounded-2xl text-[12px] sm:text-xs md:text-sm leading-relaxed shadow-sm whitespace-pre-wrap transition-all hover:shadow-md",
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
            <div className="flex w-full items-center gap-2">
              <form 
                className="flex flex-1 items-center gap-3"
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
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleListening}
                className={cn(
                  "h-10 w-10 md:h-12 md:w-12 rounded-xl border-muted transition-all shrink-0 hover:shadow-lg active:scale-95",
                  isListening ? "bg-red-100 border-red-200 text-red-600 animate-pulse hover:bg-red-200" : "bg-white hover:bg-primary/5 text-primary"
                )}
                disabled={isLoading}
              >
                {isListening ? <MicOff className="h-4 w-4 md:h-5 md:w-5" /> : <Mic className="h-4 w-4 md:h-5 md:w-5" />}
              </Button>
            </div>
          </CardFooter>
        </Card>

        {grandTotal && (
          <div className="w-full max-w-[640px] mt-4 animate-in slide-in-from-top-2 duration-300">
            <Button 
              onClick={handlePurchase}
              className="w-full h-14 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-lg shadow-xl shadow-green-600/20 gap-3 transition-all hover:scale-[1.01]"
            >
              <ShoppingCart className="h-5 w-5" />
              {language === 'mr' ? "खरेदी करा और ऑर्डर निश्चित करा" : "Purchase & Confirm Order"} — ${parseFloat(grandTotal).toFixed(2)}
            </Button>
          </div>
        )}

        <div className="w-full max-w-[640px] flex flex-col md:flex-row gap-4 md:gap-8 mt-6 pb-2 shrink-0">
          <div className="flex-1 bg-amber-50/70 p-4 rounded-xl border border-amber-200/40 flex items-start gap-3 transition-all hover:bg-amber-50">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[9px] font-black text-amber-800 uppercase tracking-widest mb-1">Safety Disclaimer</p>
              <p className="text-[10px] text-amber-700 leading-snug">Pharma Doctor matches symptoms against our verified clinical inventory. Emergency? Call 000 immediately.</p>
            </div>
          </div>
          <div className="flex-1 bg-primary/5 p-4 rounded-xl border border-primary/10 flex items-start gap-3 transition-all hover:bg-primary/10">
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

export default function AssistantPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>}>
      <AssistantContent />
    </Suspense>
  )
}
