import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save, Loader2, Upload, X, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useListCompanies } from "@/api-client-react";

const UK_VAT_RATES = [
  { value: "0", label: "0% — Zero rate" },
  { value: "5", label: "5% — Reduced rate" },
  { value: "20", label: "20% — Standard rate" },
];

interface Customer {
  id: string;
  customerRef?: string | null;
  name: string;
  address?: string | null;
  wasteLicence?: string | null;
  vatRegNo?: string | null;
  sicCode?: string | null;
  vehicleRegistration?: string | null;
  email?: string | null;
  idProofUrl?: string | null;
  idExpiryDate?: string | null;
  scCode?: string | null;
  accountNo?: string | null;
  phone?: string | null;
  vatPercentage?: string | null;
  companyIds?: string[] | null;
}

interface FormData {
  name: string;
  address: string;
  wasteLicence: string;
  vatRegNo: string;
  sicCode: string;
  vehicleRegistration: string;
  email: string;
  idProofUrl: string;
  idExpiryDate: string;
  scCode: string;
  accountNo: string;
  phone: string;
  vatPercentage: string;
  companyIds: string[];
}

const EMPTY_FORM: FormData = {
  name: "",
  address: "",
  wasteLicence: "",
  vatRegNo: "",
  sicCode: "",
  vehicleRegistration: "",
  email: "",
  idProofUrl: "",
  idExpiryDate: "",
  scCode: "",
  accountNo: "",
  phone: "",
  vatPercentage: "",
  companyIds: [],
};

function toFormData(c: Customer): FormData {
  return {
    name: c.name ?? "",
    address: c.address ?? "",
    wasteLicence: c.wasteLicence ?? "",
    vatRegNo: c.vatRegNo ?? "",
    sicCode: c.sicCode ?? "",
    vehicleRegistration: c.vehicleRegistration ?? "",
    email: c.email ?? "",
    idProofUrl: c.idProofUrl ?? "",
    idExpiryDate: c.idExpiryDate ?? "",
    scCode: c.scCode ?? "",
    accountNo: c.accountNo ?? "",
    phone: c.phone ?? "",
    vatPercentage: c.vatPercentage ?? "",
    companyIds: c.companyIds ?? [],
  };
}

function toPayload(f: FormData) {
  return {
    name: f.name.trim(),
    address: f.address.trim() || null,
    wasteLicence: f.wasteLicence.trim() || null,
    vatRegNo: f.vatRegNo.trim() || null,
    sicCode: f.sicCode.trim() || null,
    vehicleRegistration: f.vehicleRegistration.trim() || null,
    email: f.email.trim() || null,
    idProofUrl: f.idProofUrl.trim() || null,
    idExpiryDate: f.idExpiryDate.trim() || null,
    scCode: f.scCode.trim() || null,
    accountNo: f.accountNo.trim() || null,
    phone: f.phone.trim() || null,
    vatPercentage: f.vatPercentage || null,
    companyIds: f.companyIds,
  };
}

export default function CustomerForm({ customerId }: { customerId?: string }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEdit = Boolean(customerId);

  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [imageFileName, setImageFileName] = useState<string>("");

  const { data: companies = [] } = useListCompanies();

  const { data: existing, isLoading: loadingExisting } = useQuery<Customer>({
    queryKey: ["customers", customerId],
    queryFn: async () => {
      const res = await fetch(`/api/customers/${customerId}`);
      if (!res.ok) throw new Error("Failed to fetch customer");
      return res.json();
    },
    enabled: isEdit,
  });

  useEffect(() => {
    if (existing) {
      setForm(toFormData(existing));
      if (existing.idProofUrl) {
        setImageFileName(existing.idProofUrl.split("/").pop() ?? "Image on file");
      }
    }
  }, [existing]);

  const set = (key: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const toggleCompany = (id: string) => {
    setForm((prev) => ({
      ...prev,
      companyIds: prev.companyIds.includes(id)
        ? prev.companyIds.filter((c) => c !== id)
        : [...prev.companyIds, id],
    }));
  };

  const mutation = useMutation({
    mutationFn: async (payload: ReturnType<typeof toPayload>) => {
      const url = isEdit ? `/api/customers/${customerId}` : "/api/customers";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save customer");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast({
        title: isEdit ? "Customer updated" : "Customer created",
        description: isEdit
          ? "The customer record has been updated."
          : "The new customer has been added.",
      });
      setLocation("/customers");
    },
    onError: () => {
      toast({ title: "Failed to save customer", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast({ title: "Company name is required", variant: "destructive" });
      return;
    }
    mutation.mutate(toPayload(form));
  };

  if (isEdit && loadingExisting) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={() => setLocation("/customers")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">
            {isEdit ? "Edit Customer" : "Add Customer"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEdit ? "Update customer information" : "Fill in the customer details below"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-card border rounded-xl shadow-sm">
          <div className="px-6 py-4 border-b">
            <h2 className="font-semibold text-base">Customers Information</h2>
          </div>

          <div className="p-6 space-y-6">

            {/* Customer Reference — auto-generated, read-only */}
            <div className="space-y-1.5">
              <Label>Customer Reference</Label>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 h-9 w-full rounded-md border border-input bg-muted/50 px-3 text-sm text-muted-foreground">
                  <Hash className="w-3.5 h-3.5 flex-shrink-0" />
                  {isEdit && existing?.customerRef
                    ? <span className="font-mono font-medium text-foreground">{existing.customerRef}</span>
                    : <span className="italic">Auto-generated on save (e.g. CR-1, CR-2…)</span>
                  }
                </div>
                {isEdit && existing?.customerRef && (
                  <Badge variant="secondary" className="font-mono shrink-0">
                    {existing.customerRef}
                  </Badge>
                )}
              </div>
            </div>

            {/* Company Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name">
                Company Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Crow Metals Limited"
              />
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                rows={2}
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                placeholder="Street, City, Postcode"
              />
            </div>

            <Separator />

            {/* Associated Companies — multi-select */}
            {companies.length > 0 && (
              <div className="space-y-2">
                <Label>Associated Companies</Label>
                <p className="text-xs text-muted-foreground">
                  Select which LML companies this customer is linked to.
                </p>
                <div className="flex flex-wrap gap-3 mt-1">
                  {companies.map((company) => {
                    const checked = form.companyIds.includes(company.id);
                    return (
                      <label
                        key={company.id}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                          checked
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border bg-card hover:border-primary/40"
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleCompany(company.id)}
                          className="shrink-0"
                        />
                        <span className="text-sm font-medium">{company.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <Separator />

            {/* Row: Waste Carrier License + VAT Reg No */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="wasteLicence">Waste Carrier License</Label>
                <Input
                  id="wasteLicence"
                  value={form.wasteLicence}
                  onChange={(e) => set("wasteLicence", e.target.value)}
                  placeholder="e.g. CBDU421393"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="vatRegNo">VAT Reg No</Label>
                <Input
                  id="vatRegNo"
                  value={form.vatRegNo}
                  onChange={(e) => set("vatRegNo", e.target.value)}
                  placeholder="e.g. GB 123 4567 89"
                />
              </div>
            </div>

            {/* Row: SIC CODE + Vehicle Registration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="sicCode">SIC CODE</Label>
                <Input
                  id="sicCode"
                  value={form.sicCode}
                  onChange={(e) => set("sicCode", e.target.value)}
                  placeholder="e.g. 38110"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="vehicleRegistration">Vehicle Registration</Label>
                <Input
                  id="vehicleRegistration"
                  value={form.vehicleRegistration}
                  onChange={(e) => set("vehicleRegistration", e.target.value)}
                  placeholder="e.g. AB12 CDE"
                />
              </div>
            </div>

            {/* Row: Customer Email + A/C No */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Customer Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="accounts@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="accountNo">A/C No.</Label>
                <Input
                  id="accountNo"
                  value={form.accountNo}
                  onChange={(e) => set("accountNo", e.target.value)}
                  placeholder="e.g. 1234"
                />
              </div>
            </div>

            {/* Row: ID Proof + ID Expiry Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>ID Proof</Label>
                <div className="flex items-center gap-3">
                  {imageFileName ? (
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-sm text-muted-foreground truncate">
                        {imageFileName}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 flex-shrink-0"
                        onClick={() => {
                          setImageFileName("");
                          set("idProofUrl", "");
                        }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">No image selected</span>
                  )}
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setImageFileName(file.name);
                          set("idProofUrl", file.name);
                        }
                      }}
                    />
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Upload className="w-3.5 h-3.5 mr-1.5" />
                        Add Image
                      </span>
                    </Button>
                  </label>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="idExpiryDate">ID Expiry Date</Label>
                <Input
                  id="idExpiryDate"
                  type="date"
                  value={form.idExpiryDate}
                  onChange={(e) => set("idExpiryDate", e.target.value)}
                />
              </div>
            </div>

            {/* Row: S/C Code + Contact Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="scCode">S/C Code</Label>
                <Input
                  id="scCode"
                  value={form.scCode}
                  onChange={(e) => set("scCode", e.target.value)}
                  placeholder="e.g. SC-001"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Contact Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="e.g. 07700 900123"
                />
              </div>
            </div>

            {/* VAT Percentage — dropdown */}
            <div className="space-y-1.5">
              <Label htmlFor="vatPercentage">VAT Percentage</Label>
              <Select
                value={form.vatPercentage || ""}
                onValueChange={(v) => set("vatPercentage", v)}
              >
                <SelectTrigger id="vatPercentage">
                  <SelectValue placeholder="Select VAT rate…" />
                </SelectTrigger>
                <SelectContent>
                  {UK_VAT_RATES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                UK VAT rates as per HMRC guidelines.
              </p>
            </div>

          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => setLocation("/customers")}>
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending} className="gap-2">
            {mutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isEdit ? "Save Changes" : "Create Customer"}
          </Button>
        </div>
      </form>
    </div>
  );
}
