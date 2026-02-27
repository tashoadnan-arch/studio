
"use client"

import { useState } from "react"
import { Shell } from "@/components/layout-shell"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, Filter, MoreHorizontal, ArrowUpDown, AlertCircle } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const inventoryData = [
  { id: "1", name: "Amoxicillin 500mg", category: "Antibiotic", stock: 120, unit: "Capsules", expiry: "2025-08-12", status: "In Stock" },
  { id: "2", name: "Ibuprofen 200mg", category: "Analgesic", stock: 15, unit: "Tablets", expiry: "2024-12-05", status: "Low Stock" },
  { id: "3", name: "Lisinopril 10mg", category: "Antihypertensive", stock: 85, unit: "Tablets", expiry: "2026-02-15", status: "In Stock" },
  { id: "4", name: "Atorvastatin 20mg", category: "Statin", stock: 0, unit: "Tablets", expiry: "2024-10-30", status: "Out of Stock" },
  { id: "5", name: "Metformin 500mg", category: "Antidiabetic", stock: 240, unit: "Tablets", expiry: "2025-11-20", status: "In Stock" },
  { id: "6", name: "Salbutamol Inhaler", category: "Bronchodilator", stock: 42, unit: "Units", expiry: "2025-05-18", status: "In Stock" },
]

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("")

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

        <Card className="border-none shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 pb-4">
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
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow>
                  <TableHead className="w-[250px] font-semibold">Medicine Name</TableHead>
                  <TableHead className="font-semibold">Category</TableHead>
                  <TableHead className="font-semibold">Stock Level</TableHead>
                  <TableHead className="font-semibold">Expiry Date</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="text-right font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/5 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {item.status === "Low Stock" && <AlertCircle className="h-4 w-4 text-amber-500" />}
                        {item.name}
                      </div>
                    </TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      <span className="font-semibold">{item.stock}</span>
                      <span className="text-muted-foreground text-xs ml-1">{item.unit}</span>
                    </TableCell>
                    <TableCell>{item.expiry}</TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filteredData.length === 0 && (
              <div className="p-10 text-center text-muted-foreground">
                No medicines found matching your search.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Shell>
  )
}
