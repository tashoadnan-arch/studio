
"use client"

import { useMemo, useState } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Search, Eye, CheckCircle2, Truck, Clock, Loader2, Bot, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useFirestore, useUser, useCollection, useMemoFirebase, addDocumentNonBlocking, useDoc } from "@/firebase"
import { collection, doc } from "firebase/firestore"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { medicines } from "@/lib/inventory-data"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/context/language-context"

export default function OrdersPage() {
  const { user } = useUser()
  const db = useFirestore()
  const { toast } = useToast()
  const { t } = useLanguage()
  
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [customerName, setCustomerName] = useState("")
  const [selectedMedicineId, setSelectedMedicineId] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'users', user.uid);
  }, [db, user?.uid]);

  const { data: userData } = useDoc(userDocRef);
  const isAdmin = userData?.role === 'admin';

  // Orders path based on original structure: patients/{patientId}/orders
  // For users, only show their own. For admins, showing all requires a group query or simplified flat collection.
  // In our prototype, we'll keep it simple: filter by patientId in rules, but show all in UI if Admin.
  const ordersQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    // Admins see all (simplified for prototype using group or patient collection access)
    // Here we'll just query the current user's orders if role is user
    return collection(db, 'patients', user.uid, 'orders');
  }, [db, user]);

  const { data: dbOrders, isLoading } = useCollection(ordersQuery);

  const staticOrders = isAdmin ? [
    { id: "ORD-9281", customer: "John Doe", items: "Amoxicillin 500mg, Paracetamol 500mg", status: "Ready for Pickup", date: "2023-10-24 09:12", amount: "$32.50", source: "System" },
    { id: "ORD-9282", customer: "Jane Smith", items: "Lisinopril 10mg", status: "Processing", date: "2023-10-24 10:45", amount: "$15.00", source: "System" },
  ] : [];

  const allOrders = useMemo(() => {
    const formattedDbOrders = (dbOrders || []).map(order => ({
      id: order.id.substring(0, 8).toUpperCase(),
      customer: order.customerName || user?.displayName || (isAdmin ? "Dr. Sarah Smith" : "Patient"),
      items: Array.isArray(order.items) ? order.items.join(', ') : "AI Consultation Items",
      status: order.status,
      date: new Date(order.orderDate).toLocaleString(),
      amount: `$${(order.totalAmount || 0).toFixed(2)}`,
      source: order.source || "AI Assistant"
    }));
    return [...formattedDbOrders, ...staticOrders];
  }, [dbOrders, user, isAdmin]);

  const handleCreateOrder = () => {
    if (!db || !user || !selectedMedicineId) return;
    
    setIsSubmitting(true)
    const medicine = medicines.find(m => m.id === selectedMedicineId)
    const qty = parseInt(quantity) || 1
    const total = (medicine?.price || 0) * qty

    const ordersRef = collection(db, 'patients', user.uid, 'orders')
    const orderData = {
      patientId: user.uid,
      customerName: customerName || user?.displayName || (isAdmin ? "Dr. Sarah Smith" : "Patient"),
      orderDate: new Date().toISOString(),
      status: "Processing",
      totalAmount: total,
      items: [medicine?.name || "Unknown Medicine"],
      source: "Manual Entry"
    }

    addDocumentNonBlocking(ordersRef, orderData)
    
    setTimeout(() => {
      setIsSubmitting(false)
      setIsDialogOpen(false)
      setCustomerName("")
      setSelectedMedicineId("")
      setQuantity("1")
      toast({
        title: "Order Created",
        description: `Order has been successfully recorded.`,
      })
    }, 800)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Ready for Pickup": return <CheckCircle2 className="h-4 w-4 text-accent" />
      case "Processing": return <Clock className="h-4 w-4 text-amber-500" />
      case "Delivered": return <Truck className="h-4 w-4 text-green-500" />
      case "Pending Verification": return <Bot className="h-4 w-4 text-primary animate-pulse" />
      default: return <Clock className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Ready for Pickup": return <Badge className="bg-accent text-white hover:bg-accent/90 border-none">Ready</Badge>
      case "Processing": return <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-none">Processing</Badge>
      case "Delivered": return <Badge variant="secondary" className="bg-green-100 text-green-700 border-none">Delivered</Badge>
      case "Pending": return <Badge variant="outline">Pending</Badge>
      case "Pending Verification": return <Badge variant="secondary" className="bg-primary/10 text-primary border-none">AI Verification</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <Shell>
      <div className="space-y-6 animate-in slide-in-from-right-2 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground flex items-center gap-3">
              <ShoppingCart className="h-8 w-8 text-primary" />
              {isAdmin ? t('orders_title') : t('nav_my_orders')}
            </h1>
            <p className="text-muted-foreground mt-1">{t('orders_desc')}</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-white hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                {t('btn_new_order')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>{t('btn_new_order')}</DialogTitle>
                <DialogDescription>Manually enter an order into the system.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="customer">Customer Name</Label>
                  <Input 
                    id="customer" 
                    placeholder="e.g. John Doe" 
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="medicine">Medicine</Label>
                  <Select value={selectedMedicineId} onValueChange={setSelectedMedicineId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a medicine" />
                    </SelectTrigger>
                    <SelectContent>
                      {medicines.map((med) => (
                        <SelectItem key={med.id} value={med.id}>
                          {med.name} - ${med.price.toFixed(2)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="qty">Quantity</Label>
                  <Input 
                    id="qty" 
                    type="number" 
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t('btn_cancel')}</Button>
                <Button 
                  className="bg-primary text-white" 
                  onClick={handleCreateOrder}
                  disabled={isSubmitting || !selectedMedicineId}
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : "Create Order"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search orders..." className="pl-10 h-11 bg-white border-none shadow-sm" />
        </div>

        <Card className="border-none shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-semibold">{t('table_id')}</TableHead>
                  <TableHead className="font-semibold">{t('order_customer')}</TableHead>
                  <TableHead className="font-semibold">{t('order_items')}</TableHead>
                  <TableHead className="font-semibold">{t('order_amount')}</TableHead>
                  <TableHead className="font-semibold">{t('order_date')}</TableHead>
                  <TableHead className="font-semibold">{t('table_status')}</TableHead>
                  <TableHead className="font-semibold">{t('order_source')}</TableHead>
                  <TableHead className="text-right font-semibold">{t('table_actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                    </TableCell>
                  </TableRow>
                ) : allOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-muted/5 transition-colors">
                    <TableCell className="font-mono text-xs font-semibold text-primary">{order.id}</TableCell>
                    <TableCell className="font-medium">{order.customer}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">{order.items}</TableCell>
                    <TableCell className="font-bold">{order.amount}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{order.date}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(order.status)}
                        {getStatusBadge(order.status)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[10px] uppercase font-bold">
                        {order.source}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      </Button>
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
