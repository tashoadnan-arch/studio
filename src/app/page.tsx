'use client';

import { useState, useEffect, useMemo } from 'react';
import { Shell } from '@/components/layout-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Plus, 
  Filter, 
  ArrowUpDown, 
  Package, 
  Calendar as CalendarIcon, 
  Loader2,
  TrendingUp,
  AlertTriangle,
  Pill,
  CheckCircle2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { medicines as initialMedicines, type Medicine } from '@/lib/inventory-data';
import { useFirestore, useCollection, useDoc, useMemoFirebase, addDocumentNonBlocking, useUser } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function InventoryDashboard() {
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [isAdding, setIsAdding] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Gate the Firestore query by the staff record existence to prevent permission errors
  const staffRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'staffMembers', user.uid);
  }, [db, user]);

  const { data: staffData, isLoading: isStaffLoading } = useDoc(staffRef);

  const medicinesQuery = useMemoFirebase(() => {
    if (!db || !user || !staffData) return null;
    return collection(db, 'medicines');
  }, [db, user, staffData]);

  const { data: medicinesData, isLoading: isCollectionLoading } = useCollection<Medicine>(medicinesQuery);
  
  const medicines = medicinesData && medicinesData.length > 0 ? medicinesData : initialMedicines;

  useEffect(() => {
    setMounted(true);
  }, []);

  const categories = useMemo(() => ["All", ...Array.from(new Set(medicines.map(m => m.category)))], [medicines]);

  const filteredData = useMemo(() => medicines.filter(item => {
    const name = item.name || "";
    const category = item.category || "";
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }), [medicines, searchTerm, categoryFilter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Stock": return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none">In Stock</Badge>;
      case "Low Stock": return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">Low Stock</Badge>;
      case "Out of Stock": return <Badge variant="destructive" className="border-none">Out of Stock</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleAddMedicine = () => {
    if (!user) return;
    setIsAdding(true);
    const newMedicine = {
      name: "New Clinical Entry",
      category: "Uncategorized",
      pzn: "00000000",
      price: 0.00,
      unit: "unit",
      stock: 0,
      expiry: "2026-01-01",
      status: "Out of Stock",
      imageId: "medicine-pills",
      lastUpdated: new Date().toISOString(),
      description: "Medicine description pending review."
    };

    addDocumentNonBlocking(collection(db, 'medicines'), newMedicine);
    
    setTimeout(() => {
      setIsAdding(false);
      setIsDialogOpen(false);
      toast({
        title: "Database Entry Created",
        description: "Successfully added to the live clinical repository.",
      });
    }, 800);
  };

  if (!mounted) return null;

  const lowStockCount = medicines.filter(m => m.status === "Low Stock").length;
  const outOfStockCount = medicines.filter(m => m.status === "Out of Stock").length;

  const stats = [
    { 
      title: "Active Inventory", 
      value: medicines.length, 
      change: "+2", 
      trending: "up", 
      icon: Pill, 
      color: "text-primary" 
    },
    { 
      title: "Low Stock Items", 
      value: lowStockCount, 
      change: lowStockCount > 0 ? "Review Required" : "All Clear", 
      trending: lowStockCount > 0 ? "none" : "up", 
      icon: lowStockCount > 0 ? AlertTriangle : CheckCircle2, 
      color: lowStockCount > 0 ? "text-amber-500" : "text-green-500" 
    },
    { 
      title: "Out of Stock", 
      value: outOfStockCount, 
      change: outOfStockCount > 0 ? "Priority 1" : "None", 
      trending: outOfStockCount > 0 ? "down" : "up", 
      icon: Package, 
      color: outOfStockCount > 0 ? "text-destructive" : "text-green-500"
    },
    { 
      title: "Total Units", 
      value: medicines.reduce((acc, curr) => acc + (curr.stock || 0), 0), 
      change: "+120", 
      trending: "up", 
      icon: TrendingUp, 
      color: "text-green-600" 
    },
  ];

  const isLoading = isAuthLoading || isStaffLoading || (isCollectionLoading && medicines.length === 0);

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-headline font-bold text-foreground tracking-tight">Inventory Dashboard</h1>
            <p className="text-muted-foreground mt-2 text-lg">Real-time oversight of pharmacy stock and supply chain health.</p>
          </div>

          <div className="flex gap-2">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20" disabled={isLoading}>
                  <Plus className="h-5 w-5 mr-2" />
                  Add New Medicine
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New Medicine</DialogTitle>
                  <DialogDescription>
                    Enter details for the clinical catalog.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Name</Label>
                    <Input id="name" placeholder="Medicine Name" className="col-span-3" />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                  <Button className="bg-primary text-white" onClick={handleAddMedicine} disabled={isAdding}>
                    {isAdding ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : "Add to Inventory"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="overflow-hidden border-none shadow-sm bg-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-3 bg-muted rounded-2xl ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <Badge variant="secondary" className={`${stat.trending === 'up' ? 'bg-green-100 text-green-700' : stat.trending === 'down' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'} border-none font-bold`}>{stat.change}</Badge>
                </div>
                <div className="mt-5">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.title}</p>
                  <p className="text-3xl font-black text-foreground mt-1 tracking-tight">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-white/50 backdrop-blur-sm p-6 rounded-[2.5rem] border border-white/20 shadow-xl shadow-black/[0.02] overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search clinical medications..."
                className="pl-11 h-12 bg-white border-none shadow-inner rounded-2xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="lg" className="flex-1 md:flex-none h-12 bg-white border-none shadow-sm rounded-2xl px-6">
                    <Filter className="h-4 w-4 mr-2" />
                    Category: {categoryFilter}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                  <DropdownMenuLabel className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase">Filter</DropdownMenuLabel>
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
              <Button variant="outline" size="lg" className="flex-1 md:flex-none h-12 bg-white border-none shadow-sm rounded-2xl px-6">
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Sort
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border bg-white/40">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent border-b">
                    <TableHead className="font-bold text-foreground py-4">Product ID</TableHead>
                    <TableHead className="font-bold text-foreground py-4">Product Name</TableHead>
                    <TableHead className="font-bold text-foreground py-4">PZN</TableHead>
                    <TableHead className="font-bold text-foreground py-4 text-right">Price Rec</TableHead>
                    <TableHead className="font-bold text-foreground py-4">Package Size</TableHead>
                    <TableHead className="font-bold text-foreground py-4 min-w-[300px]">Descriptions</TableHead>
                    <TableHead className="font-bold text-foreground py-4">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((item) => (
                    <TableRow key={item.id} className="border-b border-muted/20 hover:bg-white transition-colors">
                      <TableCell className="font-mono text-[10px] font-bold text-primary">{item.id}</TableCell>
                      <TableCell className="font-bold text-sm min-w-[200px]">{item.name}</TableCell>
                      <TableCell className="text-xs font-medium text-muted-foreground">{item.pzn}</TableCell>
                      <TableCell className="text-right font-black text-primary text-sm">${item.price.toFixed(2)}</TableCell>
                      <TableCell className="text-xs font-medium">{item.unit}</TableCell>
                      <TableCell className="text-xs text-muted-foreground leading-relaxed py-4 max-w-md">
                        {item.description}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(item.status)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
