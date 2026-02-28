
"use client"

import { useState, useMemo, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, RefreshCw, MessageSquare, Mail, Smartphone, ArrowRight, CheckCircle2, Loader2, AlertTriangle, Info } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Progress } from "@/components/ui/progress"
import { automatedRefillReminderGeneration } from "@/ai/flows/automated-refill-reminder-generation"
import { useToast } from "@/hooks/use-toast"
import { useFirestore, useUser, useCollection, useMemoFirebase } from "@/firebase"
import { collection } from "firebase/firestore"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/context/language-context"

export default function RefillsPage() {
  const { toast } = useToast()
  const { user } = useUser()
  const db = useFirestore()
  const { t } = useLanguage()
  
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [remindersSent, setRemindersSent] = useState(142)
  const [scanTime, setScanTime] = useState("")
  const [isRefreshing, setIsRefreshing] = useState(false)

  const DAILY_GOAL = 200;

  // Set initial scan time
  useEffect(() => {
    setScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
  }, [])

  // Fetch real orders to derive refill data
  const ordersQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return collection(db, 'patients', user.uid, 'orders');
  }, [db, user]);

  const { data: dbOrders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

  // Update scan time when data arrives
  useEffect(() => {
    if (dbOrders) {
      setScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    }
  }, [dbOrders])

  const dynamicRefills = useMemo(() => {
    if (!dbOrders) return [];
    
    const now = new Date();
    return dbOrders.map(order => {
      const orderDate = new Date(order.orderDate);
      // Assume a standard 30-day refill cycle for this prototype
      const refillDate = new Date(orderDate.getTime() + (30 * 24 * 60 * 60 * 1000));
      const diffTime = refillDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return {
        id: order.id,
        patient: order.customerName || "Patient",
        medication: Array.isArray(order.items) ? order.items[0] : "Medication",
        daysLeft: diffDays,
        preference: Math.random() > 0.5 ? "SMS" : "Email",
        status: order.status
      };
    }).filter(r => r.daysLeft > 0 && r.daysLeft <= 30);
  }, [dbOrders]);

  const criticalCount = useMemo(() => {
    return dynamicRefills.filter(r => r.daysLeft <= 5).length;
  }, [dynamicRefills]);

  const handleGenerateReminder = async (patient: any) => {
    setSelectedPatient(patient)
    setIsGenerating(true)
    setGeneratedMessage(null)
    
    try {
      const response = await automatedRefillReminderGeneration({
        patientName: patient.patient,
        medicationName: patient.medication,
        daysUntilRefill: patient.daysLeft,
        contactPreference: patient.preference as any
      })
      setGeneratedMessage(response.message)
    } catch (error) {
      toast({
        title: "Clinical Logic Error",
        description: "Failed to generate reminder message through AI agent.",
        variant: "destructive"
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSendReminder = () => {
    setIsSending(true)
    setTimeout(() => {
      setIsSending(false)
      setRemindersSent(prev => prev + 1)
      toast({
        title: "Alert Dispatched",
        description: `Successfully sent proactive reminder to ${selectedPatient.patient} via ${selectedPatient.preference}.`,
      })
      setGeneratedMessage(null)
      setSelectedPatient(null)
    }, 1200)
  }

  const handleManualRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true)
    
    // Simulate a clinical scan delay
    setTimeout(() => {
      setScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
      setIsRefreshing(false)
      toast({
        title: "Clinical Scan Complete",
        description: "Patient prescriptions and order history re-analyzed for refill opportunities.",
      })
    }, 1000)
  }

  return (
    <Shell>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground flex items-center gap-2">
              <Bell className="h-7 w-7 text-primary" />
              {t('refills_title')}
            </h1>
            <p className="text-muted-foreground mt-1">{t('refills_desc')}</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleManualRefresh} 
            disabled={isRefreshing}
            className="rounded-full gap-2 px-4 h-9"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            {isRefreshing ? "Scanning..." : t('btn_refresh')}
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className={cn("border-none shadow-sm transition-all", criticalCount > 0 ? 'bg-red-50 border-red-100' : 'bg-primary/5')}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className={cn("p-3 rounded-xl", criticalCount > 0 ? 'bg-red-500 text-white shadow-lg shadow-red-200' : 'bg-primary text-white shadow-lg shadow-primary/20')}>
                  {criticalCount > 0 ? <AlertTriangle className="h-6 w-6" /> : <Bell className="h-6 w-6" />}
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{t('alert_critical')}</p>
                  <p className={cn("text-3xl font-black", criticalCount > 0 ? 'text-red-600' : 'text-primary')}>
                    {isOrdersLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : criticalCount}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-accent/5 overflow-hidden">
            <CardContent className="pt-6">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-accent text-white rounded-xl shadow-lg shadow-accent/20">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{t('alert_sent')}</p>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-[10px] w-48 leading-relaxed">Total volume of proactive clinical outreach completed in the current cycle.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <p className="text-3xl font-black text-accent">{remindersSent}</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                    <span>Goal Progress</span>
                    <span>{Math.round((remindersSent / DAILY_GOAL) * 100)}%</span>
                  </div>
                  <Progress value={(remindersSent / DAILY_GOAL) * 100} className="h-1.5" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-muted/40">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleManualRefresh}
                  disabled={isRefreshing}
                  className={cn(
                    "p-3 bg-muted text-muted-foreground rounded-xl shadow-sm transition-all",
                    !isRefreshing && "hover:bg-muted/80 cursor-pointer active:scale-95"
                  )}
                >
                  <RefreshCw className={cn("h-6 w-6", isRefreshing && "animate-spin")} />
                </button>
                <div className="flex-1">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{t('alert_last_scanned')}</p>
                  <p className="text-2xl font-black text-muted-foreground truncate">{scanTime}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-sm overflow-hidden bg-white rounded-2xl">
          <CardHeader className="bg-muted/10 border-b">
            <CardTitle className="font-headline font-bold text-xl">Upcoming Patient Refills</CardTitle>
            <CardDescription>Automated detection of impending stock-outs across our patient base.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Patient Profile</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Clinical Medication</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Days Until Due</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Preferred Channel</TableHead>
                  <TableHead className="text-right font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">{t('table_actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isOrdersLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-20">
                      <div className="flex flex-col items-center gap-3">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Scanning clinical history...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : dynamicRefills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">
                      <div className="flex flex-col items-center gap-2 opacity-50">
                        <CheckCircle2 className="h-10 w-10 text-green-500 mb-2" />
                        <p className="font-bold">No Pending Refills</p>
                        <p className="text-xs">All patient purchase cycles are currently stable.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : dynamicRefills.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-muted/5 transition-colors group">
                    <TableCell className="font-bold px-6 py-4 text-sm">{patient.patient}</TableCell>
                    <TableCell className="px-6 py-4 text-sm text-muted-foreground">{patient.medication}</TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge variant="secondary" className={cn("font-bold border-none", patient.daysLeft <= 5 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700")}>
                        {patient.daysLeft} days
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        {patient.preference === "SMS" ? <Smartphone className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />}
                        {patient.preference}
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-6 py-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-primary font-bold hover:text-primary hover:bg-primary/10 rounded-full"
                            onClick={() => handleGenerateReminder(patient)}
                          >
                            Generate Alert
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md rounded-2xl">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-xl font-headline">
                              <MessageSquare className="h-5 w-5 text-primary" />
                              Refill Reminder: {patient.patient}
                            </DialogTitle>
                            <DialogDescription className="text-xs">
                              AI Pharmacist Drafting — Personalizing for {patient.preference} delivery.
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="bg-muted/20 rounded-2xl p-6 min-h-[140px] flex flex-col justify-center border-2 border-dashed border-primary/10">
                            {isGenerating ? (
                              <div className="flex flex-col items-center justify-center gap-3">
                                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                <p className="text-xs font-bold text-primary uppercase tracking-widest">Optimizing message...</p>
                              </div>
                            ) : (
                              <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                                <div className="p-4 bg-white rounded-xl border-none shadow-inner italic text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                                  {generatedMessage}
                                </div>
                                <div className="flex items-center justify-between">
                                  <Badge variant="outline" className="text-[9px] uppercase font-black bg-primary/5 text-primary border-primary/20">AI Verified</Badge>
                                  <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">Ready for {patient.preference} Gateway</span>
                                </div>
                              </div>
                            )}
                          </div>

                          <DialogFooter className="gap-2 sm:gap-0 mt-4">
                            <Button variant="outline" className="rounded-full" onClick={() => setSelectedPatient(null)}>{t('btn_cancel')}</Button>
                            <Button 
                              className="bg-primary text-white hover:bg-primary/90 rounded-full font-bold shadow-lg shadow-primary/20 px-8" 
                              disabled={isGenerating || isSending || !generatedMessage}
                              onClick={handleSendReminder}
                            >
                              {isSending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                              Send Alert Now
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Shell>
  )
}
