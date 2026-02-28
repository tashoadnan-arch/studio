
"use client"

import { useState, useMemo, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, RefreshCw, MessageSquare, Mail, Smartphone, ArrowRight, CheckCircle2, Loader2, AlertTriangle } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { automatedRefillReminderGeneration } from "@/ai/flows/automated-refill-reminder-generation"
import { useToast } from "@/hooks/use-toast"
import { useFirestore, useUser, useCollection, useMemoFirebase } from "@/firebase"
import { collection } from "firebase/firestore"

export default function RefillsPage() {
  const { toast } = useToast()
  const { user } = useUser()
  const db = useFirestore()
  
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [remindersSent, setRemindersSent] = useState(142)
  const [scanTime, setScanTime] = useState("")

  useEffect(() => {
    setScanTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
  }, [])

  // Fetch real orders to derive refill data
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
        title: "Error",
        description: "Failed to generate reminder message.",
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
        title: "Reminder Sent",
        description: `Successfully sent reminder to ${selectedPatient.patient} via ${selectedPatient.preference}.`,
      })
      setGeneratedMessage(null)
      setSelectedPatient(null)
    }, 1500)
  }

  return (
    <Shell>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground flex items-center gap-2">
              <Bell className="h-7 w-7 text-primary" />
              Proactive Refill Alerts
            </h1>
            <p className="text-muted-foreground mt-1">Smart identification of patients who need medication refills.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="rounded-full">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Scan
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className={`border-none shadow-sm ${criticalCount > 0 ? 'bg-red-50' : 'bg-primary/5'}`}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${criticalCount > 0 ? 'bg-red-500 text-white' : 'bg-primary text-white'}`}>
                  {criticalCount > 0 ? <AlertTriangle className="h-6 w-6" /> : <Bell className="h-6 w-6" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Critical Alerts</p>
                  <p className={`text-3xl font-bold ${criticalCount > 0 ? 'text-red-600' : 'text-primary'}`}>
                    {isOrdersLoading ? "..." : criticalCount}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-accent/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-accent text-white rounded-xl">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Reminders Sent</p>
                  <p className="text-3xl font-bold text-accent">{remindersSent}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-sm bg-muted/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-muted text-muted-foreground rounded-xl">
                  <RefreshCw className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Last Scanned</p>
                  <p className="text-3xl font-bold text-muted-foreground">Today, {scanTime}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-sm overflow-hidden bg-white">
          <CardHeader>
            <CardTitle className="font-headline font-bold">Upcoming Refills</CardTitle>
            <CardDescription>Patients whose prescriptions are due within the next 30 days based on purchase history.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-semibold">Patient</TableHead>
                  <TableHead className="font-semibold">Medication</TableHead>
                  <TableHead className="font-semibold">Days Until Due</TableHead>
                  <TableHead className="font-semibold">Preferred Channel</TableHead>
                  <TableHead className="text-right font-semibold">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isOrdersLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                    </TableCell>
                  </TableRow>
                ) : dynamicRefills.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                      No upcoming refills found in patient purchase history.
                    </TableCell>
                  </TableRow>
                ) : dynamicRefills.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-muted/5">
                    <TableCell className="font-medium">{patient.patient}</TableCell>
                    <TableCell>{patient.medication}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={patient.daysLeft <= 5 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}>
                        {patient.daysLeft} days
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        {patient.preference === "SMS" ? <Smartphone className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                        {patient.preference}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-primary hover:text-primary hover:bg-primary/10"
                            onClick={() => handleGenerateReminder(patient)}
                          >
                            Generate Alert
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <MessageSquare className="h-5 w-5 text-primary" />
                              Refill Reminder for {patient.patient}
                            </DialogTitle>
                            <DialogDescription>
                              Our AI agent will draft a personalized {patient.preference} reminder.
                            </DialogDescription>
                          </DialogHeader>
                          
                          <div className="bg-muted/30 rounded-lg p-6 min-h-[120px] flex flex-col justify-center border">
                            {isGenerating ? (
                              <div className="flex flex-col items-center justify-center gap-2">
                                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                <p className="text-sm font-medium text-muted-foreground">Drafting personalized message...</p>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                <div className="p-4 bg-white rounded border italic text-sm text-foreground whitespace-pre-wrap">
                                  {generatedMessage}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Badge variant="outline" className="text-[10px] uppercase">AI GENERATED</Badge>
                                  <span>Formatted for {patient.preference}</span>
                                </div>
                              </div>
                            )}
                          </div>

                          <DialogFooter className="gap-2 sm:gap-0">
                            <Button variant="outline" onClick={() => setSelectedPatient(null)}>Cancel</Button>
                            <Button 
                              className="bg-primary text-white hover:bg-primary/90" 
                              disabled={isGenerating || isSending || !generatedMessage}
                              onClick={handleSendReminder}
                            >
                              {isSending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                              Send Alert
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
