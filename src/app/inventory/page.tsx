"use client"

import { useState, useEffect } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, Filter, MoreHorizontal, ArrowUpDown, AlertCircle, Package, Calendar as CalendarIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import { PlaceHolderImages } from "@/lib/placeholder-images"

const inventoryData = [
  { id: "1", name: "Amoxicillin 500mg", category: "Antibiotic", stock: 120, unit: "Capsules", expiry: "2025-08-12", status: "In Stock", imageId: "medicine-pills" },
  { id: "2", name: "Ibuprofen 200mg", category: "Analgesic", stock: 15, unit: "Tablets", expiry: "2024-12-05", status: "Low Stock", imageId: "medicine-bottle" },
  { id: "3", name: "Lisinopril 10mg", category: "Antihypertensive", stock: 85, unit: "Tablets", expiry: "2026-02-15", status: "In Stock", imageId: "medicine-bottle" },
  { id: "4", name: "Atorvastatin 20mg", category: "Statin", stock: 0, unit: "Tablets", expiry: "2024-10-30", status: "Out of Stock", imageId: "medicine-boxes" },
  { id: "5", name: "Metformin 500mg", category: "Antidiabetic", stock: 240, unit: "Tablets", expiry: "2025-11-20", status: "In Stock", imageId: "medicine-pills" },
  { id: "6", name: "Salbutamol Inhaler", category: "Bronchodilator", stock: 42, unit: "Units", expiry: "2025-05-18", status: "In Stock", imageId: "medicine-inhaler" },
]

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    // Defeats hydration mismatch by setting current date on mount
    setNow(new Date())
  }, [])

  const filteredData = inventoryData.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Stock": return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none">In Stock</Badge>
      case "Low Stock": return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">Low Stock</Badge>
      case "Out of Stock": return <Badge variant="destructive" className="border-none">Out of Stock</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  const getImage = (imageId: string) => {
    return PlaceHolderImages.find(img => img.id === imageId) || PlaceHolderImages[0]
  }

  return (
    <Shell>
      <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground">Medicine Inventory</h1>
            <p className="text-muted-foreground mt-1">Manage stock levels, categories, and expiration dates.</p>
          </div>
          <Button className="bg-primary text-white hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            Add New Medicine
          </Button>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search inventory..."
              className="pl-9 bg-white border-none shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Button variant="outline" size="sm" className="flex-1 md:flex-none">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline" size="sm" className="flex-1 md:flex-none">
              <ArrowUpDown className="h-4 w-4 mr-2" />
              Sort
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredData.map((item) => {
            const imageData = getImage(item.imageId);
            const isExpired = now && new Date(item.expiry) < now;
            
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
                  {isExpired && (
                    <div className="absolute inset-0 bg-destructive/10 backdrop-blur-[1px] flex items-center justify-center">
                      <Badge variant="destructive" className="animate-pulse">EXPIRED</Badge>
                    </div>
                  )}
                </div>
                <CardHeader className="p-4 pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-lg font-bold truncate">{item.name}</CardTitle>
                      <CardDescription className="text-xs">{item.category}</CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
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
                      <span className={`font-medium ${isExpired ? 'text-destructive' : ''}`}>
                        {item.expiry}
                      </span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button variant="secondary" className="w-full text-xs h-9 bg-secondary hover:bg-secondary/80 text-primary border border-primary/10 transition-colors">
                    View Inventory Details
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {filteredData.length === 0 && (
          <div className="p-16 text-center text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed border-muted">
            <Package className="h-10 w-10 mx-auto mb-4 opacity-20" />
            <p className="font-medium text-lg">No medicines found</p>
            <p className="text-sm">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </Shell>
  )
}