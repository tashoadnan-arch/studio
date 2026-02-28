
"use client"

import { useState } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bell, RefreshCw, MessageSquare, Mail, Smartphone, ArrowRight, CheckCircle2, Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog"
import { automatedRefillReminderGeneration } from "@/ai/flows/automated-refill-reminder-generation"
import { useToast } from "@/hooks/use-toast"

const pendingRefills = [
  { id: "1", patient: "Emily Johnson", medication: "Lisinopril 10mg", daysLeft: 3, preference: "SMS", lastNotified: "Never" },
  { id: "2", patient: "Robert Wilson", medication: "Atorvastatin 20mg", daysLeft: 5, preference: "Email", lastNotified: "7 days ago" },
  { id: "3", patient: "Sophia Martinez", medication: "Metformin 500mg", daysLeft: 2, preference: "SMS", lastNotified: "Never" },
  { id: "4", patient: "William Davis", medication: "Amlodipine 5mg", daysLeft: 4, preference: "Email", lastNotified: "Yesterday" },
]

export default function RefillsPage() {
  const { toast } = useToast()
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [remindersSent, setRemindersSent] = useState(142)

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
    // Simulate sending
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
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground flex items-center gap-2">
            <Bell className="h-7 w-7 text-primary" />
            Proactive Refill Alerts
          </h1>
          <p className="text-muted-foreground mt-1">Smart identification of patients who need medication refills.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-none shadow-sm bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary text-white rounded-xl">
                  <Bell className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Critical Alerts</p>
                  <p className="text-3xl font-bold text-primary">8</p>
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
          <Card className="border-none shadow-sm">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-muted text-muted-foreground rounded-xl">
                  <RefreshCw className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Last Scanned</p>
                  <p className="text-3xl font-bold">Today, 09:12</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="font-headline font-bold">Upcoming Refills</CardTitle>
            <CardDescription>Patients whose prescriptions are due within the next 7 days.</CardDescription>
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
                {pendingRefills.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-muted/5">
                    <TableCell className="font-medium">{patient.patient}</TableCell>
                    <TableCell>{patient.medication}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={patient.daysLeft <= 2 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}>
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
