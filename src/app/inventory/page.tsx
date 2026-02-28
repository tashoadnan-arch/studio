
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Shell } from '@/components/layout-shell';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Search, Plus, Filter, ArrowUpDown, Package, Calendar as CalendarIcon, Loader2, Info, SortAsc, SortDesc } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { medicines as initialMedicines, type Medicine } from '@/lib/inventory-data';
import { useFirestore, useCollection, useDoc, useMemoFirebase, setDocumentNonBlocking, useUser } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useLanguage } from '@/context/language-context';

type SortField = 'name' | 'price' | 'stock' | 'expiry';
type SortOrder = 'asc' | 'desc';

export default function ClinicalWarehouse() {
  const { toast } = useToast();
  const db = useFirestore();
  const { t } = useLanguage();
  const { user, isUserLoading: isAuthLoading } = useUser();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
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

  // State for Full Analysis Modal
  const [analysisMedicine, setAnalysisMedicine] = useState<Medicine | null>(null);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Resolve image URL from placeholder library
  const getImageUrl = (imageId: string) => {
    const img = PlaceHolderImages.find(p => p.id === imageId);
    return img ? img.imageUrl : "https://picsum.photos/seed/med/400/300";
  };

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

  const filteredAndSortedData = useMemo(() => {
    let result = medicines.filter(item => {
      const name = item.name || "";
      const category = item.category || "";
      const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           category.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });

    result.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [medicines, searchTerm, categoryFilter, sortBy, sortOrder]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "In Stock": return <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-100 border-none px-3">In Stock</Badge>;
      case "Low Stock": return <Badge variant="secondary" className="bg-amber-100 text-amber-700 hover:bg-amber-100 border-none px-3">Low Stock</Badge>;
      case "Out of Stock": return <Badge variant="destructive" className="border-none px-3">Out of Stock</Badge>;
      default: return <Badge variant="outline" className="px-3">{status}</Badge>;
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
      expiry: "2026-12-31" // Default expiry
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
        title: "Clinical Record Updated",
        description: "Medicine successfully logged in the warehouse.",
      });
    }, 800);
  };

  const handleOpenAnalysis = (medicine: Medicine) => {
    setAnalysisMedicine(medicine);
    setIsAnalysisOpen(true);
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  if (!mounted) return null;

  const isLoading = isAuthLoading || isStaffLoading || (isCollectionLoading && medicines.length === 0);

  const getSortLabel = (field: SortField) => {
    switch(field) {
      case 'name': return t('table_name');
      case 'price': return t('table_price');
      case 'stock': return t('stat_total_units');
      case 'expiry': return 'Expiry';
      default: return t('sort_label');
    }
  }

  return (
    <Shell>
      <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-headline font-bold text-foreground">{t('warehouse_title')}</h1>
            <p className="text-muted-foreground mt-1">{t('warehouse_desc')}</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary text-white hover:bg-primary/90 rounded-2xl h-11 px-6 shadow-lg shadow-primary/20" disabled={isLoading}>
                <Plus className="h-4 w-4 mr-2" />
                {t('btn_add_record')}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px] rounded-3xl p-0 overflow-hidden">
              <DialogHeader className="p-6 pb-0">
                <DialogTitle className="text-2xl font-bold">{t('btn_add_record')}</DialogTitle>
                <DialogDescription>Log a new product into the inventory hub.</DialogDescription>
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
                <Button variant="outline" className="rounded-xl" onClick={() => setIsDialogOpen(false)}>{t('btn_cancel')}</Button>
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

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search clinical medications..."
              className="pl-11 h-12 bg-white border-none shadow-sm rounded-2xl"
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
                    className="rounded-xl px-3 py-2 my-0.5 cursor-pointer"
                    checked={categoryFilter === cat}
                    onCheckedChange={() => setCategoryFilter(cat)}
                  >
                    {cat}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="lg" className="flex-1 md:flex-none h-12 bg-white border-none shadow-sm rounded-2xl px-6">
                  <ArrowUpDown className="h-4 w-4 mr-2" />
                  {t('sort_label')}: {getSortLabel(sortBy)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                <DropdownMenuLabel className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase">{t('sort_label')}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={sortBy} onValueChange={(v) => setSortBy(v as SortField)}>
                  <DropdownMenuRadioItem value="name" className="rounded-xl px-3 py-2 my-0.5 cursor-pointer">{t('table_name')}</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="price" className="rounded-xl px-3 py-2 my-0.5 cursor-pointer">{t('table_price')}</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="stock" className="rounded-xl px-3 py-2 my-0.5 cursor-pointer">{t('stat_total_units')}</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="expiry" className="rounded-xl px-3 py-2 my-0.5 cursor-pointer">Expiry Date</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-xl px-3 py-2 my-0.5 cursor-pointer flex items-center justify-between" onClick={toggleSortOrder}>
                  <div className="flex items-center gap-2">
                    {sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
                    <span>{sortOrder === 'asc' ? 'Ascending' : 'Descending'}</span>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAndSortedData.map((item) => (
              <Card key={item.id} className="overflow-hidden flex flex-col group hover:shadow-xl transition-all duration-300 border-none shadow-sm bg-white rounded-[2.5rem]">
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={getImageUrl(item.imageId)}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    data-ai-hint={item.category}
                  />
                  <div className="absolute top-4 left-4">
                    {getStatusBadge(item.status)}
                  </div>
                  <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest text-primary shadow-sm border border-white/20">
                    ID: {item.id}
                  </div>
                </div>
                
                <CardHeader className="p-6 pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="space-y-1">
                      <Badge variant="outline" className="text-[10px] uppercase font-black tracking-widest text-primary border-primary/20 bg-primary/5 py-0.5 px-2">
                        {item.category}
                      </Badge>
                      <CardTitle className="text-lg font-bold line-clamp-1 text-foreground leading-tight">{item.name}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6 pt-0 flex-1 space-y-4">
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed h-8">
                    {item.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-muted/20">
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">{t('table_price')}</p>
                      <p className="text-xl font-black text-primary">${item.price.toFixed(2)}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Expiry Date</p>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                        <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                        {item.expiry}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                    <span>Pkg: {item.unit}</span>
                    <span>PZN: {item.pzn}</span>
                  </div>
                </CardContent>
                
                <CardFooter className="p-6 pt-0">
                  <Button 
                    variant="outline" 
                    onClick={() => handleOpenAnalysis(item)}
                    className="w-full rounded-2xl h-11 border-primary/20 hover:bg-primary/5 hover:text-primary text-primary font-black transition-all gap-2 group/btn"
                  >
                    <Info className="h-4 w-4 transition-transform group-hover/btn:rotate-12" />
                    {t('analysis_btn')}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {/* Full Analysis Dialog */}
        <Dialog open={isAnalysisOpen} onOpenChange={setIsAnalysisOpen}>
          <DialogContent className="sm:max-w-[500px] rounded-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl font-headline font-bold">
                <Info className="h-5 w-5 text-primary" />
                {t('analysis_btn')}: {analysisMedicine?.name}
              </DialogTitle>
              <DialogDescription>
                Detailed pharmaceutical profile and inventory status.
              </DialogDescription>
            </DialogHeader>
            {analysisMedicine && (
              <div className="space-y-6 py-4">
                <div className="aspect-video relative rounded-2xl overflow-hidden border shadow-inner bg-muted/20">
                   <img 
                     src={getImageUrl(analysisMedicine.imageId)} 
                     alt={analysisMedicine.name}
                     className="w-full h-full object-cover"
                   />
                </div>
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-1">
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Category</p>
                     <p className="text-sm font-bold text-foreground">{analysisMedicine.category}</p>
                   </div>
                   <div className="space-y-1">
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">PZN Number</p>
                     <p className="text-sm font-mono font-bold text-foreground">{analysisMedicine.pzn}</p>
                   </div>
                   <div className="space-y-1">
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('stat_total_units')}</p>
                     <p className="text-sm font-bold text-foreground">{analysisMedicine.stock} {analysisMedicine.unit}</p>
                   </div>
                   <div className="space-y-1">
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Expiry Window</p>
                     <p className="text-sm font-bold text-foreground">{analysisMedicine.expiry}</p>
                   </div>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('table_desc')}</p>
                  <div className="p-4 bg-muted/30 rounded-2xl text-xs leading-relaxed text-foreground border border-muted/50">
                    {analysisMedicine.description}
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-muted/20">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('table_price')}</p>
                    <p className="text-2xl font-black text-primary">${analysisMedicine.price.toFixed(2)}</p>
                  </div>
                  {getStatusBadge(analysisMedicine.status)}
                </div>
              </div>
            )}
            <DialogFooter>
              <Button className="w-full rounded-2xl bg-primary text-white h-12 font-bold" onClick={() => setIsAnalysisOpen(false)}>
                {t('btn_close')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Shell>
  );
}
