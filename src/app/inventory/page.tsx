"use client"

import { useState, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, Filter, MoreHorizontal, ArrowUpDown, Package, Calendar as CalendarIcon, Loader2 } from "lucide-react"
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

export default function InventoryPage() {
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("All")
  const [medicines, setMedicines] = useState(initialInventoryData)
  const [isAdding, setIsAdding] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const [newMed, setNewMed] = useState({
    name: "",
    category: "",
    stock: "",
    unit: "Tablets",
    expiry: "",
    imageId: "medicine-pills",
    price: 0
  })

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

  return (
    <Shell>
      <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground">PharmaCorTex Warehouse</h1>
            <p className="text-muted-foreground mt-1">Direct management of our full 52-product pharmaceutical inventory.</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-white hover:bg-primary/90" suppressHydrationWarning>
                <Plus className="h-4 w-4 mr-2" />
                Add New Medicine
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Medicine</DialogTitle>
                <DialogDescription>
                  Enter the details of the new medication to add it to the inventory.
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
                  <Label htmlFor="price" className="text-right">Price</Label>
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

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search inventory..."
              className="pl-9 bg-white border-none shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              suppressHydrationWarning
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="flex-1 md:flex-none" suppressHydrationWarning>
                  <Filter className="h-4 w-4 mr-2" />
                  Filter: {categoryFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Category</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {categories.map(cat => (
                  <DropdownMenuCheckboxItem
                    key={cat}
                    checked={categoryFilter === cat}
                    onCheckedChange={() => setCategoryFilter(cat)}
                  >
                    {cat}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" size="sm" className="flex-1 md:flex-none" suppressHydrationWarning>
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Sort
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredData.map((item) => {
            const imageData = getImage(item.imageId);
            
            return (
              <Card key={item.id} className="border-none shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col group">
                <div className="relative h-48 w-full overflow-hidden">
                  <Image
                    src={imageData.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    data-ai-hint={imageData.imageHint}
                  />
                  <div className="absolute top-3 right-3">
                    {getStatusBadge(item.status)}
                  </div>
                </div>
                <CardHeader className="p-4 pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-lg font-bold truncate">{item.name}</CardTitle>
                      <CardDescription className="text-xs">{item.category}</CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" suppressHydrationWarning>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>Edit Details</DropdownMenuItem>
                        <DropdownMenuItem>Update Stock</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Archive Medicine</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 flex-1">
                  <div className="space-y-3 mt-2">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5" /> Stock Level
                      </span>
                      <span className="font-semibold">{item.stock} {item.unit}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground flex items-center gap-1.5">
                        <CalendarIcon className="h-3.5 w-3.5" /> Expiration
                      </span>
                      <span className="font-medium">
                        {item.expiry}
                      </span>
                    </div>
                    <div className="text-primary font-bold">
                      ${item.price.toFixed(2)}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button variant="secondary" className="w-full text-xs h-9 bg-secondary hover:bg-secondary/80 text-primary border border-primary/10 transition-colors" suppressHydrationWarning>
                    View Details
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </Shell>
  )
}
