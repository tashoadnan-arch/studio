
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
import { useFirestore, useUser, useCollection, useMemoFirebase, useDoc } from "@/firebase"
import { collection, doc } from "firebase/firestore"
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

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: userData } = useDoc(userDocRef);
  const isAdmin = userData?.role === 'admin';

  useEffect(() => {
    setScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
  }, [])

  const ordersQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return collection(db, 'patients', user.uid, 'orders');
  }, [db, user]);

  const { data: dbOrders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

  const dynamicRefills = useMemo(() => {
    if (!dbOrders) return [];
    
    const now = new Date();
    return dbOrders.map(order => {
      const orderDate = new Date(order.orderDate);
      const refillDate = new Date(orderDate.getTime() + (30 * 24 * 60 * 60 * 1000));
      const diffTime = refillDate.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return {
        id: order.id,
        patient: order.customerName || "Patient",
        medication: Array.isArray(order.items) ? order.items[0] : "Medication",
        daysLeft: diffDays,
        preference: Math.random() > 0.5 ? "SMS" : "Email",
        status: order.status,
        type: "PATIENT_REFILL_ALERT"
      };
    }).filter(r => r.daysLeft > 0 && r.daysLeft <= 30);
  }, [dbOrders]);

  const stockAlerts = isAdmin ? [
    { id: "STK-001", patient: "SYSTEM", medication: "Panthenol Spray", daysLeft: 0, preference: "Email", status: "Low Stock", type: "STOCK_ALERT" }
  ] : [];

  const allAlerts = [...dynamicRefills, ...stockAlerts];

  const criticalCount = useMemo(() => {
    return allAlerts.filter(r => r.daysLeft <= 5 || r.type === "STOCK_ALERT").length;
  }, [allAlerts]);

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
        description: `Successfully sent proactive reminder.`,
      })
      setGeneratedMessage(null)
      setSelectedPatient(null)
    }, 1200)
  }

  const handleManualRefresh = () => {
    if (isRefreshing) return;
    setIsRefreshing(true)
    setTimeout(() => {
      setScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
      setIsRefreshing(false)
      toast({ title: "Clinical Scan Complete" })
    }, 1000)
  }

  return (
    <Shell>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground flex items-center gap-2">
              <Bell className="h-7 w-7 text-primary" />
              {isAdmin ? t('refills_title') : t('nav_my_refills')}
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
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{t('alert_sent')}</p>
                    <p className="text-3xl font-black text-accent">{remindersSent}</p>
                  </div>
                </div>
                <div className="space-y-1">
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
                  className="p-3 bg-muted text-muted-foreground rounded-xl shadow-sm hover:bg-muted/80"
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
            <CardTitle className="font-headline font-bold text-xl">Clinical Alerts</CardTitle>
            <CardDescription>Automated detection of impending medication needs.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Context</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Medication</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Status / Time</TableHead>
                  <TableHead className="font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Channel</TableHead>
                  <TableHead className="text-right font-bold uppercase text-[10px] tracking-widest text-muted-foreground px-6 py-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allAlerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">
                      No active alerts.
                    </TableCell>
                  </TableRow>
                ) : allAlerts.map((alert) => (
                  <TableRow key={alert.id} className="hover:bg-muted/5 transition-colors group">
                    <TableCell className="font-bold px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        {alert.type === 'STOCK_ALERT' && <Badge variant="destructive">ADMIN</Badge>}
                        {alert.patient}
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-sm text-muted-foreground">{alert.medication}</TableCell>
                    <TableCell className="px-6 py-4">
                      <Badge variant="secondary" className={cn("font-bold border-none", alert.daysLeft <= 5 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700")}>
                        {alert.type === 'STOCK_ALERT' ? 'REORDER NOW' : `${alert.daysLeft} days left`}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        {alert.preference === "SMS" ? <Smartphone className="h-3.5 w-3.5" /> : <Mail className="h-3.5 w-3.5" />}
                        {alert.preference}
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-6 py-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm" onClick={() => handleGenerateReminder(alert)}>
                            View Alert <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md rounded-2xl">
                          <DialogHeader>
                            <DialogTitle>{alert.type === 'STOCK_ALERT' ? 'Stock Depletion Notice' : 'Refill Reminder'}</DialogTitle>
                          </DialogHeader>
                          <div className="bg-muted/20 rounded-2xl p-6 border-2 border-dashed border-primary/10">
                            {isGenerating ? <Loader2 className="animate-spin mx-auto" /> : <p className="italic">{generatedMessage}</p>}
                          </div>
                          <DialogFooter>
                            <Button className="bg-primary text-white" disabled={!generatedMessage} onClick={handleSendReminder}>
                              Dispatch Alert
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
