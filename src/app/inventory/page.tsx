'use client';

import { useState, useEffect, useMemo } from 'react';
import { Shell } from '@/components/layout-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Plus, Filter, ArrowUpDown, Package, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';
import { medicines as initialMedicines, type Medicine } from '@/lib/inventory-data';
import { useFirestore, useCollection, useDoc, useMemoFirebase, addDocumentNonBlocking, useUser } from '@/firebase';
import { collection, doc } from 'firebase/firestore';

export default function ClinicalWarehouse() {
  const { toast } = useToast();
  const db = useFirestore();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [isAdding, setIsAdding] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Gate the Firestore query by the staff record existence to prevent permission errors
  const staffRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'staffMembers', user.uid);
  }, [db, user]);

  const { data: staffData, isLoading: isStaffLoading } = useDoc(staffRef);

  const medicinesQuery = useMemoFirebase(() => {
    // Only query if user is authenticated AND staff record exists
    if (!db || !user || !staffData) return null;
    return collection(db, 'medicines');
  }, [db, user, staffData]);

  const { data: medicinesData, isLoading: isCollectionLoading } = useCollection<Medicine>(medicinesQuery);
  
  // Use static data as fallback while loading or if collection is empty
  const medicines = medicinesData && medicinesData.length > 0 ? medicinesData : initialMedicines;

  const categories = useMemo(() => ["All", ...Array.from(new Set(medicines.map(m => m.category)))], [medicines]);

  const filteredData = useMemo(() => medicines.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }), [medicines, searchTerm, categoryFilter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Stock": return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none" suppressHydrationWarning>In Stock</Badge>;
      case "Low Stock": return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none" suppressHydrationWarning>Low Stock</Badge>;
      case "Out of Stock": return <Badge variant="destructive" className="border-none" suppressHydrationWarning>Out of Stock</Badge>;
      default: return <Badge variant="outline" suppressHydrationWarning>{status}</Badge>;
    }
  };

  const getImage = (imageId: string) => {
    return PlaceHolderImages.find(img => img.id === imageId) || PlaceHolderImages[2];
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
      lastUpdated: new Date().toISOString()
    };

    addDocumentNonBlocking(collection(db, 'medicines'), newMedicine);

    setTimeout(() => {
      setIsAdding(false);
      setIsDialogOpen(false);
      toast({
        title: "Clinical Record Updated",
        description: "Medicine successfully logged in the warehouse.",
      });
    }, 800);
  };

  if (!mounted) return null;

  const isLoading = isAuthLoading || isStaffLoading || (isCollectionLoading && medicines.length === 0);

  return (
    <Shell>
      <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground" suppressHydrationWarning>Clinical Warehouse</h1>
            <p className="text-muted-foreground mt-1">Direct management of our full 53-product pharmaceutical inventory.</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-white hover:bg-primary/90" suppressHydrationWarning disabled={isLoading}>
                <Plus className="h-4 w-4 mr-2" />
                Add Clinical Record
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add Clinical Record</DialogTitle>
                <DialogDescription>Log a new product into the 53-item inventory hub.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input id="name" placeholder="Medicine Name" className="col-span-3" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} suppressHydrationWarning>Cancel</Button>
                <Button className="bg-primary text-white" onClick={handleAddMedicine} disabled={isAdding} suppressHydrationWarning>
                  {isAdding ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : "Log Medicine"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search warehouse..."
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
              <DropdownMenuContent align="end" className="w-48" suppressHydrationWarning>
                <DropdownMenuLabel suppressHydrationWarning>Category</DropdownMenuLabel>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-20">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
          ) : filteredData.map((item) => {
            const imageData = getImage(item.imageId);
            return (
              <Card key={item.id} className="border-none shadow-sm overflow-hidden hover:shadow-md transition-all duration-300 flex flex-col group bg-white rounded-3xl" suppressHydrationWarning>
                <div className="relative h-40 w-full overflow-hidden bg-muted">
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
                      <CardTitle className="text-lg font-bold truncate" suppressHydrationWarning>{item.name}</CardTitle>
                      <CardDescription className="text-xs uppercase font-semibold text-primary/70" suppressHydrationWarning>{item.category}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 flex-1">
                  <div className="space-y-2 mt-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground flex items-center gap-1.5" suppressHydrationWarning><Package className="h-3 w-3" /> Stock</span>
                      <span className="font-bold" suppressHydrationWarning>{item.stock} {item.unit}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground flex items-center gap-1.5" suppressHydrationWarning><CalendarIcon className="h-3 w-3" /> Expiry</span>
                      <span className="font-medium" suppressHydrationWarning>{item.expiry}</span>
                    </div>
                    <div className="text-primary font-black text-sm pt-2" suppressHydrationWarning>
                      ${item.price.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-muted-foreground font-mono" suppressHydrationWarning>
                      PZN: {item.pzn}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button variant="secondary" className="w-full text-[10px] h-8 bg-secondary hover:bg-primary hover:text-white rounded-xl transition-colors border-none" suppressHydrationWarning>
                    Warehouse Analysis
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
