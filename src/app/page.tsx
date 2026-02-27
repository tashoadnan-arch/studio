"use client"

import { useState, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Search, 
  Plus, 
  Filter, 
  MoreHorizontal, 
  ArrowUpDown, 
  Package, 
  Calendar as CalendarIcon, 
  Loader2,
  TrendingUp,
  AlertTriangle,
  Pill,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Image from "next/image"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { useToast } from "@/hooks/use-toast"

const initialInventoryData = [
  { id: "1", name: "Panthenol Spray", category: "Skin Care", stock: 45, unit: "130g", expiry: "2026-05-12", status: "In Stock", imageId: "medicine-pills", price: 16.95 },
  { id: "2", name: "Omega-3 Total", category: "Vitamins", stock: 24, unit: "200ml", expiry: "2025-12-10", status: "In Stock", imageId: "medicine-syrup", price: 27.00 },
  { id: "3", name: "Paracetamol 500mg", category: "Pain relief", stock: 150, unit: "20 tabs", expiry: "2027-01-15", status: "In Stock", imageId: "medicine-tablets-blue", price: 2.06 },
  { id: "4", name: "Mucosolvan Retard", category: "Cough", stock: 12, unit: "50 caps", expiry: "2026-08-22", status: "Low Stock", imageId: "medicine-capsules-yellow", price: 39.97 },
  { id: "5", name: "Iberogast Classic", category: "Digestion", stock: 32, unit: "50ml", expiry: "2025-11-30", status: "In Stock", imageId: "medicine-syrup", price: 28.98 },
  { id: "6", name: "Vividrin Eye Drops", category: "Allergy", stock: 0, unit: "30x0.5ml", expiry: "2026-02-15", status: "Out of Stock", imageId: "medicine-bottle", price: 8.28 },
  { id: "7", name: "Sinupret Syrup", category: "Cough", stock: 18, unit: "100ml", expiry: "2025-09-12", status: "Low Stock", imageId: "medicine-syrup", price: 13.30 },
  { id: "8", name: "Nurofen 200mg", category: "Pain relief", stock: 85, unit: "12 tabs", expiry: "2026-11-05", status: "In Stock", imageId: "medicine-tablets-blue", price: 10.98 },
  { id: "9", name: "Magnesium Verla N", category: "Vitamins", stock: 120, unit: "50 tabs", expiry: "2026-04-20", status: "In Stock", imageId: "medicine-tablets-blue", price: 6.40 },
  { id: "10", name: "Metformin 500mg", category: "Diabetes", stock: 55, unit: "100 tabs", expiry: "2025-12-30", status: "In Stock", imageId: "medicine-tablets-blue", price: 22.90 },
]

export default function InventoryDashboard() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("All")
  const [medicines, setMedicines] = useState(initialInventoryData)
  const [isAdding, setIsAdding] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  const [newMed, setNewMed] = useState({
    name: "",
    category: "",
    stock: "",
    unit: "Tablets",
    expiry: "",
    imageId: "medicine-pills",
    price: 0
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  const categories = ["All", ...Array.from(new Set(medicines.map(m => m.category)))]

  const filteredData = medicines.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Stock": return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none" suppressHydrationWarning>In Stock</Badge>
      case "Low Stock": return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none" suppressHydrationWarning>Low Stock</Badge>
      case "Out of Stock": return <Badge variant="destructive" className="border-none" suppressHydrationWarning>Out of Stock</Badge>
      default: return <Badge variant="outline" suppressHydrationWarning>{status}</Badge>
    }
  }

  const getImage = (imageId: string) => {
    return PlaceHolderImages.find(img => img.id === imageId) || PlaceHolderImages[0]
  }

  const handleAddMedicine = () => {
    if (!newMed.name || !newMed.category || !newMed.stock || !newMed.expiry) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields to add a new medicine.",
        variant: "destructive"
      })
      return
    }

    setIsAdding(true)

    setTimeout(() => {
      const stockNum = parseInt(newMed.stock)
      let status = "In Stock"
      if (stockNum === 0) status = "Out of Stock"
      else if (stockNum < 20) status = "Low Stock"

      const newItem = {
        id: Math.random().toString(36).substr(2, 9),
        ...newMed,
        stock: stockNum,
        status,
        price: Number(newMed.price)
      }

      setMedicines(prev => [newItem, ...prev])
      setIsAdding(false)
      setIsDialogOpen(false)
      setNewMed({
        name: "",
        category: "",
        stock: "",
        unit: "Tablets",
        expiry: "",
        imageId: "medicine-pills",
        price: 0
      })

      toast({
        title: "Medicine Added",
        description: `${newItem.name} has been added to the inventory.`,
      })
    }, 800)
  }

  if (!mounted) return null

  const stats = [
    { title: "Active SKUs", value: medicines.length, change: "+5", trending: "up", icon: Pill, color: "text-primary" },
    { title: "Critical Stock", value: medicines.filter(m => m.status === "Low Stock").length, change: "Check Orders", trending: "none", icon: AlertTriangle, color: "text-amber-500" },
    { title: "Stockouts", value: medicines.filter(m => m.status === "Out of Stock").length, change: "-2", trending: "down", icon: Package, color: "text-destructive" },
    { title: "Total Inventory", value: medicines.reduce((acc, curr) => acc + curr.stock, 0), change: "+340", trending: "up", icon: TrendingUp, color: "text-green-600" },
  ]

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-headline font-bold text-foreground tracking-tight" suppressHydrationWarning>PharmaCorTex Inventory Hub</h1>
            <p className="text-muted-foreground mt-2 text-lg">Comprehensive oversight of our 52 licensed products and clinical stock.</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20" suppressHydrationWarning>
                <Plus className="h-5 w-5 mr-2" />
                Add New Medicine
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Medicine</DialogTitle>
                <DialogDescription>
                  Enter the details of the new medication to add it to the digital pharmacy catalog.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Paracetamol" 
                    className="col-span-3" 
                    value={newMed.name}
                    onChange={(e) => setNewMed({...newMed, name: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="category" className="text-right">Category</Label>
                  <Input 
                    id="category" 
                    placeholder="e.g. Analgesic" 
                    className="col-span-3" 
                    value={newMed.category}
                    onChange={(e) => setNewMed({...newMed, category: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="price" className="text-right">Price ($)</Label>
                  <Input 
                    id="price" 
                    type="number"
                    step="0.01"
                    placeholder="0.00" 
                    className="col-span-3" 
                    value={newMed.price}
                    onChange={(e) => setNewMed({...newMed, price: Number(e.target.value)})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="stock" className="text-right">Stock</Label>
                  <Input 
                    id="stock" 
                    type="number" 
                    placeholder="0" 
                    className="col-span-3" 
                    value={newMed.stock}
                    onChange={(e) => setNewMed({...newMed, stock: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="expiry" className="text-right">Expiry</Label>
                  <Input 
                    id="expiry" 
                    type="date" 
                    className="col-span-3" 
                    value={newMed.expiry}
                    onChange={(e) => setNewMed({...newMed, expiry: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} suppressHydrationWarning>Cancel</Button>
                <Button 
                  className="bg-primary text-white hover:bg-primary/90" 
                  onClick={handleAddMedicine}
                  disabled={isAdding}
                  suppressHydrationWarning
                >
                  {isAdding ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
                  Add to Inventory
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="overflow-hidden border-none shadow-sm bg-card hover:shadow-md transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-3 bg-muted rounded-2xl ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  {stat.trending !== "none" && (
                    <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${stat.trending === "up" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {stat.change}
                      {stat.trending === "up" ? <ArrowUpRight className="h-3 w-3 ml-0.5" /> : <ArrowDownRight className="h-3 w-3 ml-0.5" />}
                    </div>
                  )}
                  {stat.trending === "none" && <Badge variant="secondary" className="bg-amber-100 text-amber-700 border-none font-bold">{stat.change}</Badge>}
                </div>
                <div className="mt-5">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.title}</p>
                  <p className="text-3xl font-black text-foreground mt-1 tracking-tight">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-white/50 backdrop-blur-sm p-4 rounded-3xl border border-white/20 shadow-xl shadow-black/[0.02]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search 52 clinical medications..."
                className="pl-11 h-12 bg-white border-none shadow-inner ring-offset-background placeholder:text-muted-foreground/50 focus-visible:ring-2 focus-visible:ring-primary/20 rounded-2xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                suppressHydrationWarning
              />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="lg" className="flex-1 md:flex-none h-12 bg-white border-none shadow-sm rounded-2xl px-6" suppressHydrationWarning>
                    <Filter className="h-4 w-4 mr-2" />
                    Category: {categoryFilter}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                  <DropdownMenuLabel className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase">Filter by Category</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {categories.map(cat => (
                    <DropdownMenuCheckboxItem
                      key={cat}
                      className="rounded-xl px-3 py-2 my-0.5"
                      checked={categoryFilter === cat}
                      onCheckedChange={() => setCategoryFilter(cat)}
                    >
                      {cat}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="outline" size="lg" className="flex-1 md:flex-none h-12 bg-white border-none shadow-sm rounded-2xl px-6" suppressHydrationWarning>
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Sort
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredData.map((item) => {
              const imageData = getImage(item.imageId);
              
              return (
                <Card key={item.id} className="border-none shadow-sm overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 flex flex-col group bg-white rounded-[2rem]">
                  <div className="relative h-56 w-full overflow-hidden">
                    <Image
                      src={imageData.imageUrl}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      data-ai-hint={imageData.imageHint}
                    />
                    <div className="absolute top-4 right-4 z-10">
                      {getStatusBadge(item.status)}
                    </div>
                  </div>
                  <CardHeader className="p-6 pb-2">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <CardTitle className="text-xl font-black truncate text-foreground tracking-tight">{item.name}</CardTitle>
                        <CardDescription className="text-xs font-bold uppercase tracking-wider text-primary/70">{item.category}</CardDescription>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0 rounded-xl hover:bg-muted" suppressHydrationWarning>
                            <MoreHorizontal className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-2xl p-2">
                          <DropdownMenuLabel className="text-xs">Actions</DropdownMenuLabel>
                          <DropdownMenuItem className="rounded-xl">Edit Details</DropdownMenuItem>
                          <DropdownMenuItem className="rounded-xl">Update Stock</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive rounded-xl">Archive Medicine</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 pt-2 flex-1">
                    <div className="space-y-4 mt-4">
                      <div className="flex justify-between items-center text-sm p-3 bg-muted/40 rounded-2xl border border-muted-foreground/5">
                        <span className="text-muted-foreground font-medium flex items-center gap-2">
                          <Package className="h-4 w-4" /> Stock
                        </span>
                        <span className="font-black text-foreground">{item.stock} {item.unit}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm p-3 bg-muted/40 rounded-2xl border border-muted-foreground/5">
                        <span className="text-muted-foreground font-medium flex items-center gap-2">
                          <CalendarIcon className="h-4 w-4" /> Expiry
                        </span>
                        <span className="font-bold text-foreground">
                          {item.expiry}
                        </span>
                      </div>
                      <div className="text-lg font-black text-primary">
                        ${item.price.toFixed(2)}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="p-6 pt-0">
                    <Button variant="secondary" className="w-full text-xs font-bold h-11 bg-secondary hover:bg-primary hover:text-white rounded-2xl transition-all duration-300 border-none" suppressHydrationWarning>
                      Full Clinical Analysis
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          {filteredData.length === 0 && (
            <div className="p-24 text-center text-muted-foreground bg-white/50 rounded-[3rem] border-4 border-dashed border-muted/30">
              <Package className="h-16 w-16 mx-auto mb-6 opacity-10" />
              <p className="font-black text-2xl text-foreground/20">Zero Results</p>
              <p className="text-sm mt-2">We couldn't find any medications matching your criteria.</p>
              <Button variant="link" onClick={() => {setSearchTerm(""); setCategoryFilter("All")}} className="mt-4 text-primary font-bold">Clear all filters</Button>
            </div>
          )}
        </div>
      </div>
    </Shell>
  )
}
