'use client';

import { useState, useEffect, useMemo } from 'react';
import { Shell } from '@/components/layout-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Search, 
  Plus, 
  Filter, 
  ArrowUpDown, 
  Package, 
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { medicines as initialMedicines, type Medicine } from '@/lib/inventory-data';
import { useFirestore, useCollection, useDoc, useMemoFirebase, setDocumentNonBlocking, useUser } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useLanguage } from '@/context/language-context';

export default function InventoryDashboard() {
  const { toast } = useToast();
  const db = useFirestore();
  const { t } = useLanguage();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [isAdding, setIsAdding] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Form State
  const [formValues, setFormValues] = useState({
    id: "",
    name: "",
    pzn: "",
    price: "",
    unit: "",
    stock: "",
    description: "",
    category: "General"
  });

  useEffect(() => {
    setMounted(true);
  }, []);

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
      case "In Stock": return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none">{status}</Badge>;
      case "Low Stock": return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none">{status}</Badge>;
      case "Out of Stock": return <Badge variant="destructive" className="border-none">{status}</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleAddMedicine = () => {
    if (!user || !db || !formValues.id || !formValues.name) return;
    setIsAdding(true);
    
    const stockNum = parseInt(formValues.stock) || 0;
    const priceNum = parseFloat(formValues.price) || 0;

    const newMedicine = {
      id: formValues.id,
      name: formValues.name,
      pzn: formValues.pzn,
      price: priceNum,
      unit: formValues.unit,
      stock: stockNum,
      description: formValues.description,
      category: formValues.category,
      status: stockNum > 20 ? "In Stock" : stockNum > 0 ? "Low Stock" : "Out of Stock",
      imageId: "medicine-pills",
      lastUpdated: new Date().toISOString(),
      expiry: "2026-12-31"
    };

    const docRef = doc(db, 'medicines', formValues.id);
    setDocumentNonBlocking(docRef, newMedicine, { merge: true });
    
    setTimeout(() => {
      setIsAdding(false);
      setIsDialogOpen(false);
      setFormValues({
        id: "",
        name: "",
        pzn: "",
        price: "",
        unit: "",
        stock: "",
        description: "",
        category: "General"
      });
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
    { title: t('stat_active'), value: medicines.length, change: "+2", trending: "up", icon: Pill, color: "text-primary" },
    { title: t('stat_low'), value: lowStockCount, change: lowStockCount > 0 ? "Review Required" : "All Clear", trending: lowStockCount > 0 ? "none" : "up", icon: lowStockCount > 0 ? AlertTriangle : CheckCircle2, color: lowStockCount > 0 ? "text-amber-500" : "text-green-500" },
    { title: t('stat_out'), value: outOfStockCount, change: outOfStockCount > 0 ? "Priority 1" : "None", trending: outOfStockCount > 0 ? "down" : "up", icon: Package, color: outOfStockCount > 0 ? "text-destructive" : "text-green-500" },
    { title: t('stat_total_units'), value: medicines.reduce((acc, curr) => acc + (curr.stock || 0), 0), change: "+120", trending: "up", icon: TrendingUp, color: "text-green-600" },
  ];

  const isLoading = isAuthLoading || isStaffLoading || (isCollectionLoading && medicines.length === 0);

  return (
    <Shell>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-headline font-bold text-foreground tracking-tight">{t('dash_title')}</h1>
            <p className="text-muted-foreground mt-2 text-lg">{t('dash_desc')}</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20" disabled={isLoading}>
                <Plus className="h-5 w-5 mr-2" />
                {t('btn_add_med')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px] rounded-3xl p-0 overflow-hidden">
              <DialogHeader className="p-6 pb-0">
                <DialogTitle className="text-2xl font-bold">{t('btn_add_record')}</DialogTitle>
                <DialogDescription>Enter full details to log a new pharmaceutical product.</DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[70vh] p-6">
                <div className="grid gap-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="productId">{t('table_id')}</Label>
                      <Input 
                        id="productId" 
                        placeholder="e.g. 16066" 
                        value={formValues.id}
                        onChange={(e) => setFormValues({...formValues, id: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pzn">{t('table_pzn')}</Label>
                      <Input 
                        id="pzn" 
                        placeholder="e.g. 04020784" 
                        value={formValues.pzn}
                        onChange={(e) => setFormValues({...formValues, pzn: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">{t('table_name')}</Label>
                    <Input 
                      id="name" 
                      placeholder="e.g. Panthenol Spray" 
                      value={formValues.name}
                      onChange={(e) => setFormValues({...formValues, name: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">{t('table_price')} ($)</Label>
                      <Input 
                        id="price" 
                        type="number" 
                        step="0.01" 
                        placeholder="0.00" 
                        value={formValues.price}
                        onChange={(e) => setFormValues({...formValues, price: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">{t('table_unit')}</Label>
                      <Input 
                        id="unit" 
                        placeholder="e.g. 130 g" 
                        value={formValues.unit}
                        onChange={(e) => setFormValues({...formValues, unit: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="stock">{t('stat_total_units')}</Label>
                      <Input 
                        id="stock" 
                        type="number" 
                        placeholder="0" 
                        value={formValues.stock}
                        onChange={(e) => setFormValues({...formValues, stock: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Input 
                        id="category" 
                        placeholder="e.g. Skin" 
                        value={formValues.category}
                        onChange={(e) => setFormValues({...formValues, category: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">{t('table_desc')}</Label>
                    <Textarea 
                      id="description" 
                      placeholder="Enter usage, dosage, and indications..." 
                      className="min-h-[100px]"
                      value={formValues.description}
                      onChange={(e) => setFormValues({...formValues, description: e.target.value})}
                    />
                  </div>
                </div>
              </ScrollArea>
              <DialogFooter className="p-6 bg-muted/20 border-t">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl">Cancel</Button>
                <Button 
                  className="bg-primary text-white rounded-xl px-8" 
                  onClick={handleAddMedicine} 
                  disabled={isAdding || !formValues.id || !formValues.name}
                >
                  {isAdding ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : "Log Medicine"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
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
                  {t('filter_label')}: {categoryFilter}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                <DropdownMenuLabel className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase">{t('filter_label')}</DropdownMenuLabel>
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
              {t('sort_label')}
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-3xl border bg-white shadow-sm">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-bold text-foreground">{t('table_id')}</TableHead>
                  <TableHead className="font-bold text-foreground">{t('table_name')}</TableHead>
                  <TableHead className="font-bold text-foreground">{t('table_pzn')}</TableHead>
                  <TableHead className="font-bold text-foreground text-right">{t('table_price')}</TableHead>
                  <TableHead className="font-bold text-foreground">{t('table_unit')}</TableHead>
                  <TableHead className="font-bold text-foreground text-center">{t('stat_total_units')}</TableHead>
                  <TableHead className="font-bold text-foreground min-w-[300px]">{t('table_desc')}</TableHead>
                  <TableHead className="font-bold text-foreground">{t('table_status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/5 transition-colors">
                    <TableCell className="font-mono text-[10px] font-bold text-primary">{item.id}</TableCell>
                    <TableCell className="font-bold text-sm">{item.name}</TableCell>
                    <TableCell className="text-xs font-medium text-muted-foreground">{item.pzn}</TableCell>
                    <TableCell className="text-right font-black text-primary text-sm">${item.price.toFixed(2)}</TableCell>
                    <TableCell className="text-xs font-medium">{item.unit}</TableCell>
                    <TableCell className="text-sm font-black text-center">{item.stock}</TableCell>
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
    </Shell>
  );
}
