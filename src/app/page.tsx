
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
  const { t, language } = useLanguage();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [isAdding, setIsAdding] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [formValues, setFormValues] = useState({
    id: "",
    name: "",
    name_mr: "",
    pzn: "",
    price: "",
    unit: "",
    stock: "",
    description: "",
    description_mr: "",
    category: "General",
    category_mr: "सामान्य"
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
    const name = (language === 'mr' ? item.name_mr : item.name) || "";
    const category = (language === 'mr' ? item.category_mr : item.category) || "";
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }), [medicines, searchTerm, categoryFilter, language]);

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
      name_mr: formValues.name_mr || formValues.name,
      pzn: formValues.pzn,
      price: priceNum,
      unit: formValues.unit,
      stock: stockNum,
      description: formValues.description,
      description_mr: formValues.description_mr || formValues.description,
      category: formValues.category,
      category_mr: formValues.category_mr || formValues.category,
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
        name_mr: "",
        pzn: "",
        price: "",
        unit: "",
        stock: "",
        description: "",
        description_mr: "",
        category: "General",
        category_mr: "सामान्य"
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
              </DialogHeader>
              <ScrollArea className="max-h-[70vh] p-6">
                <div className="grid gap-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="productId">{t('table_id')}</Label>
                      <Input id="productId" value={formValues.id} onChange={(e) => setFormValues({...formValues, id: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pzn">{t('table_pzn')}</Label>
                      <Input id="pzn" value={formValues.pzn} onChange={(e) => setFormValues({...formValues, pzn: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">{t('table_name')} (English)</Label>
                    <Input id="name" value={formValues.name} onChange={(e) => setFormValues({...formValues, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name_mr">{t('table_name')} (Marathi)</Label>
                    <Input id="name_mr" value={formValues.name_mr} onChange={(e) => setFormValues({...formValues, name_mr: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">{t('table_price')}</Label>
                      <Input id="price" value={formValues.price} onChange={(e) => setFormValues({...formValues, price: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">{t('table_unit')}</Label>
                      <Input id="unit" value={formValues.unit} onChange={(e) => setFormValues({...formValues, unit: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stock">{t('stat_total_units')}</Label>
                    <Input id="stock" value={formValues.stock} onChange={(e) => setFormValues({...formValues, stock: e.target.value})} />
                  </div>
                </div>
              </ScrollArea>
              <DialogFooter className="p-6 bg-muted/20 border-t">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t('btn_cancel')}</Button>
                <Button onClick={handleAddMedicine} disabled={isAdding}>Log Medicine</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="border-none shadow-sm bg-card hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-3 bg-muted rounded-2xl transition-colors duration-300 group-hover:bg-primary group-hover:text-white ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-5">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.title}</p>
                  <p className="text-3xl font-black text-foreground mt-1 tracking-tight">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="overflow-x-auto rounded-3xl border bg-white shadow-sm">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>{t('table_id')}</TableHead>
                <TableHead>{t('table_pzn')}</TableHead>
                <TableHead>{t('table_name')}</TableHead>
                <TableHead>{t('table_price')}</TableHead>
                <TableHead>{t('table_unit')}</TableHead>
                <TableHead>{t('stat_total_units')}</TableHead>
                <TableHead>{t('table_status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell className="font-mono text-xs">{item.id}</TableCell>
                  <TableCell className="font-mono text-[10px] text-muted-foreground">{item.pzn}</TableCell>
                  <TableCell className="font-bold">{language === 'mr' ? (item.name_mr || item.name) : item.name}</TableCell>
                  <TableCell className="font-mono font-bold">${(item.price || 0).toFixed(2)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{item.unit}</TableCell>
                  <TableCell>{item.stock}</TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </Shell>
  );
}
