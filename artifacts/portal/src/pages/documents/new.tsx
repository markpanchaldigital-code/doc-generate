import { useState, useEffect, useMemo } from "react";
import { useLocation, useParams } from "wouter";
import { 
  useListCompanies, 
  useListDocumentTypes, 
  useCreateDocument,
  useUpdateDocument,
  useGetDocument,
  useListProducts,
  useListCategories,
  DocumentInput,
  DocumentInputStatus,
  getListDocumentsQueryKey,
  getGetDocumentQueryKey,
  getGetDashboardSummaryQueryKey,
  getGetCompanyStatsQueryKey
} from "@/api-client-react";
import { 
  Building2, 
  FileText, 
  CheckCircle2, 
  ChevronRight, 
  ArrowLeft,
  Save,
  Wand2,
  Trash2,
  Plus,
  ChevronsUpDown,
  Check,
  Package
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { getIcon } from "@/lib/icon-map";
import { cn } from "@/lib/utils";

// ── Product Picker combobox ──────────────────────────────────────────────────
interface Product { id: string; name: string; unit?: string | null; categoryId?: string | null; ewcCode?: string | null; }
interface Category { id: string; name: string; }

function ProductPicker({
  value,
  onSelect,
  products,
  categories,
}: {
  value: string;
  onSelect: (product: Product) => void;
  products: Product[];
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);

  const grouped = useMemo(() => {
    const map = new Map<string, { category: Category; products: Product[] }>();
    for (const cat of categories) {
      map.set(cat.id, { category: cat, products: [] });
    }
    for (const p of products) {
      const key = p.categoryId ?? "__none__";
      if (!map.has(key)) map.set(key, { category: { id: key, name: "Other" }, products: [] });
      map.get(key)!.products.push(p);
    }
    return [...map.values()].filter(g => g.products.length > 0);
  }, [products, categories]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal text-left"
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || "Select a product…"}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[380px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search products…" />
          <CommandList>
            <CommandEmpty>No products found.</CommandEmpty>
            {grouped.map(({ category, products: catProducts }) => (
              <CommandGroup key={category.id} heading={category.name}>
                {catProducts.map(p => (
                  <CommandItem
                    key={p.id}
                    value={p.name}
                    onSelect={() => {
                      onSelect(p);
                      setOpen(false);
                    }}
                  >
                    <Check className={cn("mr-2 h-4 w-4", value === p.name ? "opacity-100" : "opacity-0")} />
                    {p.name}
                    {p.unit && (
                      <span className="ml-auto text-xs text-muted-foreground">/ {p.unit}</span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// ── Customer Picker combobox ──────────────────────────────────────────────────
interface Customer {
  id: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  accountNo?: string | null;
  sicCode?: string | null;
  vehicleRegistration?: string | null;
  wasteLicence?: string | null;
  vatRegNo?: string | null;
  scCode?: string | null;
  vatPercentage?: string | null;
  customerRef?: string | null;
}

function CustomerPicker({
  value,
  onSelect,
  customers,
}: {
  value: string;
  onSelect: (customer: Customer) => void;
  customers: Customer[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal text-left"
        >
          <span className={cn("truncate", !value && "text-muted-foreground")}>
            {value || "Search & select a customer…"}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[420px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search by name or CR ref…" />
          <CommandList>
            <CommandEmpty>No customers found.</CommandEmpty>
            <CommandGroup>
              {customers.map(c => (
                <CommandItem
                  key={c.id}
                  value={`${c.name} ${c.customerRef ?? ""}`}
                  onSelect={() => {
                    onSelect(c);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("mr-2 h-4 w-4 shrink-0", value === c.name ? "opacity-100" : "opacity-0")} />
                  <div className="flex items-center justify-between w-full gap-3 min-w-0">
                    <span className="truncate">{c.name}</span>
                    {c.customerRef && (
                      <span className="text-xs font-mono text-muted-foreground shrink-0 bg-muted px-1.5 py-0.5 rounded">
                        {c.customerRef}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function NewDocument() {
  const { id: editId } = useParams<{ id?: string }>();
  const isEditMode = !!editId;
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialCompanyId = searchParams.get("companyId");
  
  const [step, setStep] = useState(isEditMode ? 3 : 1);
  const [companyId, setCompanyId] = useState<string | null>(initialCompanyId);
  const [docType, setDocType] = useState<string | null>(null);
  
  const [title, setTitle] = useState("");
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loadedExisting, setLoadedExisting] = useState(false);
  
  const { data: companies } = useListCompanies();
  const { data: documentTypes } = useListDocumentTypes();
  const { data: products = [] } = useListProducts();
  const { data: categories = [] } = useListCategories();

  const { data: existingDocument, isLoading: isLoadingExisting } = useGetDocument(editId ?? "", {
    query: { enabled: isEditMode, queryKey: getGetDocumentQueryKey(editId ?? "") }
  });
  
  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["customers"],
    queryFn: async () => {
      const res = await fetch("/api/customers");
      if (!res.ok) throw new Error("Failed to fetch customers");
      return res.json();
    }
  });
  const createDocument = useCreateDocument();
  const updateDocument = useUpdateDocument();
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const selectedCompany = companies?.find(c => c.id === companyId);
  const selectedDocType = documentTypes?.find(d => d.key === docType);

  // Prefill form state from the existing document once it's loaded.
  useEffect(() => {
    if (isEditMode && existingDocument && !loadedExisting) {
      setCompanyId(existingDocument.companyId);
      setDocType(existingDocument.type);
      setTitle(existingDocument.title);
      setFormData((existingDocument.data as Record<string, any>) || {});
      setLoadedExisting(true);
    }
  }, [isEditMode, existingDocument, loadedExisting]);

  useEffect(() => {
    if (selectedDocType && !title && !isEditMode) {
      setTitle(selectedDocType.label);
    }
  }, [selectedDocType]);

  useEffect(() => {
    if (step === 3 && selectedDocType) {
      if (selectedDocType.key === 'weighbridge_ticket' || selectedDocType.key === 'waste_transfer_note') {
        setFormData(prev => {
          const updates: Record<string, any> = {};
          if (!prev.time) {
            const now = new Date();
            updates.time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
          }
          // Auto-fill Holder — representing with our company name
          if (selectedDocType.key === 'waste_transfer_note' && selectedCompany && !prev.holderRepresenting) {
            updates.holderRepresenting = selectedCompany.name;
          }
          return Object.keys(updates).length ? { ...prev, ...updates } : prev;
        });
      }
    }
  }, [step, selectedDocType, selectedCompany]);

  // WTN: auto-calculate goodsTotal from line items
  useEffect(() => {
    if (selectedDocType?.key !== 'waste_transfer_note') return;
    const items = (formData.lineItems as any[]) || [];
    const goods = parseFloat(
      items.reduce((s: number, i: any) => s + ((i.netWeight || 0) * (i.unitPrice || 0)), 0).toFixed(2)
    );
    if (formData.goodsTotal !== goods) {
      setFormData(prev => ({ ...prev, goodsTotal: goods }));
    }
  }, [formData.lineItems, selectedDocType?.key]);

  // WTN: auto-calculate vatAmount and grandTotal from goodsTotal + VAT rate
  useEffect(() => {
    if (selectedDocType?.key !== 'waste_transfer_note') return;
    const goods = Number(formData.goodsTotal) || 0;
    const rate = Number(formData._vatRate) || 0;
    const includeVat = formData.includeVat === 'Yes';
    const vat = includeVat ? parseFloat((goods * rate / 100).toFixed(2)) : 0;
    const grand = parseFloat((goods + vat).toFixed(2));
    if (formData.vatAmount !== vat || formData.grandTotal !== grand) {
      setFormData(prev => ({ ...prev, vatAmount: vat, grandTotal: grand }));
    }
  }, [formData.goodsTotal, formData.includeVat, formData._vatRate, selectedDocType?.key]);

  const handleNext = () => {
    if (step === 1 && !companyId) return;
    if (step === 2 && !docType) return;
    setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);

  const updateFormData = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = (status: DocumentInputStatus) => {
    if (!companyId || !docType || !selectedCompany) return;

    const payload: DocumentInput = {
      companyId,
      type: docType,
      title: title || selectedDocType?.label || "Untitled Document",
      status,
      data: formData,
    };

    if (isEditMode && editId) {
      updateDocument.mutate(
        { id: editId, data: payload },
        {
          onSuccess: (doc) => {
            queryClient.invalidateQueries({ queryKey: getGetDocumentQueryKey(editId) });
            queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetCompanyStatsQueryKey(companyId) });
            toast({
              title: "Document updated",
              description: "Your changes have been saved.",
            });
            setLocation(`/documents/${doc.id}`);
          },
          onError: (err: any) => {
            toast({
              title: "Error updating document",
              description: err.message,
              variant: "destructive",
            });
          }
        }
      );
      return;
    }

    createDocument.mutate(
      { data: payload },
      {
        onSuccess: (doc) => {
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetCompanyStatsQueryKey(companyId) });
          toast({
            title: status === 'generated' ? "Document generated" : "Draft saved",
            description: "The document has been created successfully.",
          });
          setLocation(`/documents/${doc.id}`);
        },
        onError: (err: any) => {
          toast({
            title: "Error creating document",
            description: err.message,
            variant: "destructive",
          });
        }
      }
    );
  };

  const isSaving = createDocument.isPending || updateDocument.isPending;

  const renderStepIndicator = () => {
    const steps = [
      { id: 1, label: "Company" },
      { id: 2, label: "Type" },
      { id: 3, label: "Data" }
    ];
    return (
      <div className="flex items-center justify-center mb-8">
        {steps.map((s, idx) => (
          <div key={s.id} className="flex items-center">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 font-medium text-sm transition-colors ${
              step === s.id 
                ? 'border-primary bg-primary text-primary-foreground' 
                : step > s.id 
                  ? 'border-primary bg-primary/10 text-primary' 
                  : 'border-muted bg-muted text-muted-foreground'
            }`}>
              {step > s.id ? <CheckCircle2 className="w-5 h-5" /> : s.id}
            </div>
            <span className={`ml-2 text-sm font-medium ${step >= s.id ? 'text-foreground' : 'text-muted-foreground'}`}>
              {s.label}
            </span>
            {idx < steps.length - 1 && (
              <div className="w-12 h-0.5 mx-4 bg-muted">
                <div className="h-full bg-primary transition-all" style={{ width: step > s.id ? '100%' : '0%' }} />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  if (isEditMode && isLoadingExisting) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
        <div className="h-20 rounded-xl border bg-card animate-pulse" />
        <div className="h-[400px] rounded-xl border bg-card animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="icon"
          onClick={() => {
            if (isEditMode) { setLocation(`/documents/${editId}`); return; }
            location === '/documents/new' ? setLocation('/documents') : handleBack();
          }}
          disabled={!isEditMode && step === 1 && location !== '/documents/new'}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{isEditMode ? 'Edit Document' : 'Create Document'}</h1>
          <p className="text-muted-foreground">
            {isEditMode ? 'Update the document details below and save your changes.' : 'Follow the steps to generate a new document.'}
          </p>
        </div>
      </div>

      {!isEditMode && renderStepIndicator()}

      <div className="bg-card border rounded-xl shadow-sm overflow-hidden min-h-[400px] flex flex-col">
        <div className="p-6 flex-1">

          {/* STEP 1: COMPANY */}
          {step === 1 && !isEditMode && (
            <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-semibold mb-4">Select a Company</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companies?.map(c => (
                  <div 
                    key={c.id}
                    className={`p-4 border rounded-xl cursor-pointer transition-all ${
                      companyId === c.id 
                        ? 'border-primary ring-1 ring-primary bg-primary/5' 
                        : 'hover:border-primary/50 hover:bg-muted/50'
                    }`}
                    onClick={() => {
                      setCompanyId(c.id);
                      setTimeout(() => setStep(2), 100);
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-card border flex items-center justify-center overflow-hidden shrink-0">
                        {c.logoUrl ? (
                          <img src={c.logoUrl} alt={c.name} className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 truncate">
                        <div className="font-semibold truncate">{c.name}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {[c.city, c.country].filter(Boolean).join(", ")}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: DOC TYPE */}
          {step === 2 && !isEditMode && (
            <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
              <h2 className="text-xl font-semibold mb-4">Select Document Type</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {documentTypes?.map(t => {
                  const Icon = getIcon(t.icon);
                  return (
                    <div 
                      key={t.key}
                      className={`p-4 border rounded-xl cursor-pointer transition-all ${
                        docType === t.key 
                          ? 'border-primary ring-1 ring-primary bg-primary/5' 
                          : 'hover:border-primary/50 hover:bg-muted/50'
                      }`}
                    onClick={() => {
                      setDocType(t.key);
                      setTimeout(() => setStep(3), 100);
                    }}
                    >
                      <div className="flex gap-4 items-start">
                        <div className={`p-2 rounded-lg ${docType === t.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-semibold">{t.label}</div>
                          <div className="text-sm text-muted-foreground mt-1">{t.description}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: DATA ENTRY */}
          {step === 3 && selectedDocType && (
            <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col md:flex-row gap-4 justify-between md:items-end border-b pb-4">
                <div>
                  <h2 className="text-xl font-semibold">{selectedDocType.label}</h2>
                  <p className="text-sm text-muted-foreground">For {selectedCompany?.name}</p>
                </div>
                <div className="w-full md:w-64">
                  <Label>Document Title</Label>
                  <Input 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                    placeholder="e.g. November Invoice"
                  />
                </div>
              </div>

              {selectedDocType.sections.map(section => {
                const sectionFields = selectedDocType.fields.filter(
                  f => f.section === section.key || (!f.section && section.key === 'default')
                );
                if (sectionFields.length === 0) return null;

                return (
                  <div key={section.key} className="space-y-4">
                    <h3 className="font-medium text-lg text-primary">{section.label}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {sectionFields.map(field => {

                        // ── LINE ITEMS with product picker ──────────────────
                        if (field.type === 'lineItems') {
                          const items = (formData[field.key] as any[]) || [];
                          const isWTN = selectedDocType.key === 'waste_transfer_note';
                          const isWeightOnly = selectedDocType.key === 'delivery_note' || selectedDocType.key === 'weighbridge_ticket';

                          return (
                            <div key={field.key} className="col-span-1 md:col-span-2 space-y-2 border rounded-xl p-4">
                              <div className="flex justify-between items-center mb-3">
                                <Label className="flex items-center gap-2">
                                  <Package className="w-4 h-4" />
                                  {field.label}
                                </Label>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const newItem = isWTN
                                      ? { description: '', grossWeight: 0, deduction: 0, netWeight: 0, unitPrice: 0 }
                                      : { description: '', quantity: 1, unitPrice: 0 };
                                    updateFormData(field.key, [...items, newItem]);
                                  }}
                                >
                                  <Plus className="w-4 h-4 mr-2" /> Add Item
                                </Button>
                              </div>

                              {items.length === 0 ? (
                                <div className="text-sm text-muted-foreground text-center py-6 italic">
                                  No items added yet. Click "Add Item" to pick products from the catalogue.
                                </div>
                              ) : (
                                <div className="space-y-3">

                                  {/* ── WTN columns: Product | Gross Weight | Deduction | Net Weight | Price ── */}
                                  {isWTN ? (
                                    <>
                                      <div className="hidden md:grid grid-cols-[1fr_100px_100px_100px_100px_40px] gap-2 px-1">
                                        <span className="text-xs font-medium text-muted-foreground">Product</span>
                                        <span className="text-xs font-medium text-muted-foreground">Gross Wt</span>
                                        <span className="text-xs font-medium text-muted-foreground">Deduction</span>
                                        <span className="text-xs font-medium text-muted-foreground">Net Wt</span>
                                        <span className="text-xs font-medium text-muted-foreground">£ Price/t</span>
                                        <span />
                                      </div>
                                      {items.map((item: any, idx: number) => (
                                        <div key={idx} className="grid grid-cols-1 md:grid-cols-[1fr_100px_100px_100px_100px_40px] gap-2 items-center">
                                          <ProductPicker
                                            value={item.description}
                                            products={products}
                                            categories={categories}
                                            onSelect={(p) => {
                                              const newItems = [...items];
                                              newItems[idx] = { ...newItems[idx], description: p.name, productId: p.id, ewcCode: p.ewcCode ?? '' };
                                              updateFormData(field.key, newItems);
                                            }}
                                          />
                                          {/* Gross Weight */}
                                          <Input
                                            type="number"
                                            placeholder="0"
                                            min={0}
                                            step="0.001"
                                            value={item.grossWeight ?? 0}
                                            onChange={(e) => {
                                              const gross = Number(e.target.value);
                                              const deduction = Number(item.deduction ?? 0);
                                              const net = Math.max(0, gross - deduction);
                                              const newItems = [...items];
                                              newItems[idx] = { ...newItems[idx], grossWeight: gross, netWeight: net };
                                              updateFormData(field.key, newItems);
                                            }}
                                          />
                                          {/* Deduction */}
                                          <Input
                                            type="number"
                                            placeholder="0"
                                            min={0}
                                            step="0.001"
                                            value={item.deduction ?? 0}
                                            onChange={(e) => {
                                              const deduction = Number(e.target.value);
                                              const gross = Number(item.grossWeight ?? 0);
                                              const net = Math.max(0, gross - deduction);
                                              const newItems = [...items];
                                              newItems[idx] = { ...newItems[idx], deduction, netWeight: net };
                                              updateFormData(field.key, newItems);
                                            }}
                                          />
                                          {/* Net Weight — auto-calculated, read-only */}
                                          <Input
                                            type="number"
                                            readOnly
                                            tabIndex={-1}
                                            className="bg-muted/50 cursor-default"
                                            value={(item.netWeight ?? 0).toFixed(3)}
                                          />
                                          {/* Price per tonne */}
                                          <Input
                                            type="number"
                                            placeholder="0.00"
                                            step="0.01"
                                            min={0}
                                            value={item.unitPrice ?? 0}
                                            onChange={(e) => {
                                              const newItems = [...items];
                                              newItems[idx] = { ...newItems[idx], unitPrice: Number(e.target.value) };
                                              updateFormData(field.key, newItems);
                                            }}
                                          />
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() => updateFormData(field.key, items.filter((_: any, i: number) => i !== idx))}
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </Button>
                                        </div>
                                      ))}
                                      {/* WTN Total — based on netWeight × price */}
                                      <div className="flex flex-col items-end gap-1 pt-2 border-t text-sm">
                                        <div className="text-muted-foreground">
                                          Net weight total: <span className="font-medium text-foreground">
                                            {items.reduce((s: number, i: any) => s + (i.netWeight || 0), 0).toFixed(3)}
                                          </span>
                                        </div>
                                        <div className="font-semibold">
                                          Total: £{items.reduce(
                                            (s: number, i: any) => s + ((i.netWeight || 0) * (i.unitPrice || 0)),
                                            0
                                          ).toFixed(2)}
                                        </div>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      {/* ── Standard columns: Product | Qty | (Price) ── */}
                                      <div className={`hidden md:grid gap-2 px-1 ${
                                        isWeightOnly ? 'grid-cols-[1fr_96px_40px]' : 'grid-cols-[1fr_96px_112px_40px]'
                                      }`}>
                                        <span className="text-xs font-medium text-muted-foreground">Product</span>
                                        <span className="text-xs font-medium text-muted-foreground">Qty (Tons)</span>
                                        {!isWeightOnly && (
                                          <span className="text-xs font-medium text-muted-foreground">Price</span>
                                        )}
                                        <span />
                                      </div>
                                      {items.map((item: any, idx: number) => (
                                        <div key={idx} className={`grid gap-2 items-center ${
                                          isWeightOnly
                                            ? 'grid-cols-1 md:grid-cols-[1fr_96px_40px]'
                                            : 'grid-cols-1 md:grid-cols-[1fr_96px_112px_40px]'
                                        }`}>
                                          <ProductPicker
                                            value={item.description}
                                            products={products}
                                            categories={categories}
                                            onSelect={(p) => {
                                              const newItems = [...items];
                                              newItems[idx] = { ...newItems[idx], description: p.name };
                                              updateFormData(field.key, newItems);
                                            }}
                                          />
                                          <Input
                                            type="number"
                                            placeholder="Qty"
                                            min={0}
                                            value={item.quantity}
                                            onChange={(e) => {
                                              const newItems = [...items];
                                              newItems[idx] = { ...newItems[idx], quantity: Number(e.target.value) };
                                              updateFormData(field.key, newItems);
                                            }}
                                          />
                                          {!isWeightOnly && (
                                            <Input
                                              type="number"
                                              placeholder="£ Price"
                                              step="0.01"
                                              min={0}
                                              value={item.unitPrice}
                                              onChange={(e) => {
                                                const newItems = [...items];
                                                newItems[idx] = { ...newItems[idx], unitPrice: Number(e.target.value) };
                                                updateFormData(field.key, newItems);
                                              }}
                                            />
                                          )}
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() => updateFormData(field.key, items.filter((_: any, i: number) => i !== idx))}
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </Button>
                                        </div>
                                      ))}
                                      {!isWeightOnly && (
                                        <div className="flex justify-end pt-2 border-t text-sm font-semibold">
                                          Total: £{items.reduce(
                                            (sum: number, item: any) => sum + ((item.quantity || 0) * (item.unitPrice || 0)),
                                            0
                                          ).toFixed(2)}
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        }

                        // ── WTN computed read-only fields ───────────────────
                        if (selectedDocType.key === 'waste_transfer_note' &&
                            (field.key === 'goodsTotal' || field.key === 'vatAmount' || field.key === 'grandTotal')) {
                          const isGrand = field.key === 'grandTotal';
                          const val = Number(formData[field.key]) || 0;
                          const vatRate = Number(formData._vatRate) || 0;
                          const vatLabel = field.key === 'vatAmount' && vatRate > 0
                            ? `VAT @ ${vatRate}% (£)`
                            : field.label;
                          return (
                            <div key={field.key} className={`space-y-1 ${isGrand ? 'col-span-1 md:col-span-2' : ''}`}>
                              <Label className="text-sm text-muted-foreground">{vatLabel}</Label>
                              <div className={`flex items-center h-10 px-3 rounded-md border text-sm font-mono ${
                                isGrand
                                  ? 'bg-primary/5 border-primary text-primary font-bold text-base'
                                  : 'bg-muted/40 border-input'
                              }`}>
                                £{val.toFixed(2)}
                              </div>
                              {isGrand && (
                                <p className="text-xs text-muted-foreground">Goods total + VAT</p>
                              )}
                            </div>
                          );
                        }

                        // ── Standard inputs ─────────────────────────────────
                        return (
                          <div key={field.key} className={`space-y-1 ${field.type === 'textarea' ? 'col-span-1 md:col-span-2' : ''}`}>
                            <Label className="flex items-center gap-1">
                              {field.label}
                              {field.required && <span className="text-destructive">*</span>}
                            </Label>
                            
                            {field.key === 'customerName' || field.key === 'recipientName' || field.key === 'billToName' || field.key === 'payeeName' ? (
                              <CustomerPicker
                                value={formData[field.key] || ''}
                                customers={customers}
                                onSelect={(c) => {
                                  updateFormData(field.key, c.name);
                                  if (field.key === 'customerName') {
                                    // weighbridge_ticket + waste_transfer_note
                                    if (c.address) updateFormData('customerAddress', c.address);
                                    // Fill customerRef field (WTN) and accountNo field (weighbridge)
                                    if (c.customerRef) {
                                      updateFormData('customerRef', c.customerRef);
                                      updateFormData('accountNo', c.customerRef);
                                    }
                                    if (c.sicCode) updateFormData('sicCode', c.sicCode);
                                    if (c.vehicleRegistration) updateFormData('vehicleNo', c.vehicleRegistration);
                                    if (c.wasteLicence) updateFormData('licenceNo', c.wasteLicence);
                                    // VAT rate → taxRate (invoice), includeVat + _vatRate (WTN)
                                    if (c.vatPercentage) {
                                      const rate = Number(c.vatPercentage);
                                      updateFormData('_vatRate', rate);
                                      updateFormData('taxRate', c.vatPercentage);
                                      updateFormData('includeVat', rate > 0 ? 'Yes' : 'No');
                                    }
                                  } else if (field.key === 'recipientName') {
                                    // delivery_note
                                    if (c.address) updateFormData('recipientAddress', c.address);
                                    if (c.phone) updateFormData('recipientPhone', c.phone);
                                    if (c.email) updateFormData('recipientEmail', c.email);
                                    if (c.wasteLicence) updateFormData('carrierLicence', c.wasteLicence);
                                  } else if (field.key === 'billToName') {
                                    // invoice
                                    if (c.address) updateFormData('billToAddress', c.address);
                                    if (c.email) updateFormData('billToEmail', c.email);
                                    if (c.vatPercentage) updateFormData('taxRate', c.vatPercentage);
                                  } else if (field.key === 'payeeName') {
                                    // remittance_advice — use CR ref as the payee reference
                                    if (c.address) updateFormData('payeeAddress', c.address);
                                    if (c.customerRef) updateFormData('payeeReference', c.customerRef);
                                  }
                                }}
                              />
                            ) : field.type === 'textarea' ? (
                              <Textarea 
                                placeholder={field.placeholder || ''} 
                                value={formData[field.key] || ''}
                                onChange={e => updateFormData(field.key, e.target.value)}
                              />
                            ) : field.type === 'select' && field.options ? (
                              <Select 
                                value={formData[field.key] || ''} 
                                onValueChange={v => updateFormData(field.key, v)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={field.placeholder || "Select option"} />
                                </SelectTrigger>
                                <SelectContent>
                                  {field.options.map(opt => (
                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <Input 
                                type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                                placeholder={field.placeholder || ''} 
                                value={formData[field.key] || ''}
                                onChange={e => {
                                  const val = field.type === 'number' ? Number(e.target.value) : e.target.value;
                                  updateFormData(field.key, val);
                                  
                                  // Auto-calculate Net Weight
                                  if (field.key === 'grossWeight' || field.key === 'tareWeight') {
                                    const gross = field.key === 'grossWeight' ? Number(val) : Number(formData.grossWeight || 0);
                                    const tare = field.key === 'tareWeight' ? Number(val) : Number(formData.tareWeight || 0);
                                    updateFormData('netWeight', gross - tare);
                                  }
                                }}
                              />
                            )}
                            {field.helpText && (
                              <p className="text-xs text-muted-foreground">{field.helpText}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-4 border-t bg-muted/20 flex justify-between">
          <Button
            variant="ghost"
            onClick={() => isEditMode ? setLocation(`/documents/${editId}`) : handleBack()}
            disabled={!isEditMode && step === 1}
          >
            {isEditMode ? 'Cancel' : 'Back'}
          </Button>

          {!isEditMode && step < 3 ? (
            <Button 
              onClick={handleNext} 
              disabled={(step === 1 && !companyId) || (step === 2 && !docType)}
            >
              Continue <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <div className="flex gap-2">
              {isEditMode ? (
                <Button
                  onClick={() => handleSave(existingDocument?.status ?? 'generated')}
                  disabled={isSaving}
                >
                  <Save className="w-4 h-4 mr-2" /> Save Changes
                </Button>
              ) : (
                <>
                  <Button 
                    variant="outline" 
                    onClick={() => handleSave('draft')}
                    disabled={isSaving}
                  >
                    <Save className="w-4 h-4 mr-2" /> Save Draft
                  </Button>
                  <Button 
                    onClick={() => handleSave('generated')}
                    disabled={isSaving}
                  >
                    <Wand2 className="w-4 h-4 mr-2" /> Generate Document
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
