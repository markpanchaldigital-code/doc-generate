import { useState, useMemo } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Users,
  Pencil,
  Trash2,
  Filter,
  X,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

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
  createdAt: string;
}

type SortKey = "customerRef" | "name" | "sicCode" | "createdAt";
type SortDir = "asc" | "desc";

function useAllCustomers() {
  return useQuery<Customer[]>({
    queryKey: ["customers", "all"],
    queryFn: async () => {
      const res = await fetch("/api/customers");
      if (!res.ok) throw new Error("Failed to fetch customers");
      return res.json();
    },
  });
}

export default function CustomersList() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [filterWasteLicence, setFilterWasteLicence] = useState("all");
  const [filterVat, setFilterVat] = useState("all");
  const [filterSic, setFilterSic] = useState("all");

  const [sortKey, setSortKey] = useState<SortKey>("customerRef");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: customers = [], isLoading } = useAllCustomers();

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) throw new Error("Failed to delete");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast({ title: "Customer deleted" });
      setDeleteId(null);
    },
    onError: () => {
      toast({ title: "Failed to delete customer", variant: "destructive" });
    },
  });

  const sicOptions = useMemo(() => {
    const codes = customers.map((c) => c.sicCode).filter(Boolean) as string[];
    return [...new Set(codes)].sort();
  }, [customers]);

  const filtered = useMemo(() => {
    let rows = [...customers];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.customerRef?.toLowerCase().includes(q) ||
          c.accountNo?.toLowerCase().includes(q) ||
          c.phone?.toLowerCase().includes(q),
      );
    }

    if (filterWasteLicence === "yes") rows = rows.filter((c) => !!c.wasteLicence);
    if (filterWasteLicence === "no") rows = rows.filter((c) => !c.wasteLicence);
    if (filterVat === "yes") rows = rows.filter((c) => !!c.vatRegNo);
    if (filterVat === "no") rows = rows.filter((c) => !c.vatRegNo);
    if (filterSic !== "all") rows = rows.filter((c) => c.sicCode === filterSic);

    rows.sort((a, b) => {
      let av = "";
      let bv = "";
      if (sortKey === "customerRef") { av = a.customerRef ?? ""; bv = b.customerRef ?? ""; }
      else if (sortKey === "name") { av = a.name; bv = b.name; }
      else if (sortKey === "sicCode") { av = a.sicCode ?? ""; bv = b.sicCode ?? ""; }
      else if (sortKey === "createdAt") { av = a.createdAt; bv = b.createdAt; }
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });

    return rows;
  }, [customers, search, filterWasteLicence, filterVat, filterSic, sortKey, sortDir]);

  const activeFilterCount = [
    filterWasteLicence !== "all",
    filterVat !== "all",
    filterSic !== "all",
  ].filter(Boolean).length;

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronsUpDown className="w-3.5 h-3.5 text-muted-foreground/50" />;
    return sortDir === "asc"
      ? <ChevronUp className="w-3.5 h-3.5 text-primary" />
      : <ChevronDown className="w-3.5 h-3.5 text-primary" />;
  }

  function clearFilters() {
    setSearch("");
    setFilterWasteLicence("all");
    setFilterVat("all");
    setFilterSic("all");
  }

  const customerToDelete = customers.find((c) => c.id === deleteId);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-muted-foreground text-sm">
            {filtered.length} of {customers.length} customer{customers.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button onClick={() => setLocation("/customers/new")} className="gap-2 self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Add Customer
        </Button>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Search name, email, ref, account…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <Select value={filterWasteLicence} onValueChange={setFilterWasteLicence}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Waste Licence" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All — Waste Licence</SelectItem>
            <SelectItem value="yes">Has Waste Licence</SelectItem>
            <SelectItem value="no">No Waste Licence</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterVat} onValueChange={setFilterVat}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="VAT Reg" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All — VAT Reg</SelectItem>
            <SelectItem value="yes">VAT Registered</SelectItem>
            <SelectItem value="no">Not VAT Registered</SelectItem>
          </SelectContent>
        </Select>

        {sicOptions.length > 0 && (
          <Select value={filterSic} onValueChange={setFilterSic}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="SIC Code" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All SIC Codes</SelectItem>
              {sicOptions.map((code) => (
                <SelectItem key={code} value={code}>{code}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {activeFilterCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1.5 text-muted-foreground">
            <X className="w-3.5 h-3.5" />
            Clear ({activeFilterCount})
          </Button>
        )}
      </div>

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filterWasteLicence !== "all" && (
            <Badge variant="secondary" className="gap-1.5 pr-1.5">
              <Filter className="w-3 h-3" />
              {filterWasteLicence === "yes" ? "Has Waste Licence" : "No Waste Licence"}
              <button onClick={() => setFilterWasteLicence("all")} className="ml-0.5">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {filterVat !== "all" && (
            <Badge variant="secondary" className="gap-1.5 pr-1.5">
              <Filter className="w-3 h-3" />
              {filterVat === "yes" ? "VAT Registered" : "Not VAT Registered"}
              <button onClick={() => setFilterVat("all")} className="ml-0.5">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
          {filterSic !== "all" && (
            <Badge variant="secondary" className="gap-1.5 pr-1.5">
              <Filter className="w-3 h-3" />
              SIC: {filterSic}
              <button onClick={() => setFilterSic("all")} className="ml-0.5">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="space-y-0">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-14 border-b bg-muted/30 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <Users className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="font-semibold mb-1">
              {search || activeFilterCount ? "No customers match" : "No customers yet"}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {search || activeFilterCount
                ? "Try adjusting your search or filters."
                : "Add your first customer to get started."}
            </p>
            {!search && !activeFilterCount && (
              <Button onClick={() => setLocation("/customers/new")} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Customer
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  {/* Customer Ref — first column */}
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground w-36">
                    <button
                      className="flex items-center gap-1.5 hover:text-foreground transition-colors"
                      onClick={() => toggleSort("customerRef")}
                    >
                      Customer Ref <SortIcon col="customerRef" />
                    </button>
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    <button
                      className="flex items-center gap-1.5 hover:text-foreground transition-colors"
                      onClick={() => toggleSort("name")}
                    >
                      Company Name <SortIcon col="name" />
                    </button>
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden md:table-cell">
                    Contact
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden lg:table-cell">
                    <button
                      className="flex items-center gap-1.5 hover:text-foreground transition-colors"
                      onClick={() => toggleSort("sicCode")}
                    >
                      SIC Code <SortIcon col="sicCode" />
                    </button>
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden xl:table-cell">
                    Waste Licence
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden xl:table-cell">
                    VAT Reg No
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground hidden lg:table-cell">
                    VAT %
                  </th>
                  <th className="w-20 px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => (
                  <tr
                    key={c.id}
                    className={`border-b last:border-b-0 hover:bg-muted/30 transition-colors ${
                      idx % 2 === 0 ? "bg-background" : "bg-muted/10"
                    }`}
                  >
                    {/* Customer Ref */}
                    <td className="px-4 py-3">
                      {c.customerRef ? (
                        <Badge variant="secondary" className="font-mono text-xs">
                          {c.customerRef}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground/40 text-xs">—</span>
                      )}
                    </td>

                    {/* Company Name */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-xs font-bold text-primary">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <Link href={`/customers/${c.id}/edit`}>
                            <span className="font-medium hover:text-primary cursor-pointer transition-colors">
                              {c.name}
                            </span>
                          </Link>
                          {c.address && (
                            <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                              {c.address}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-4 py-3 hidden md:table-cell">
                      <div className="space-y-0.5">
                        {c.email && (
                          <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                            {c.email}
                          </p>
                        )}
                        {c.phone && (
                          <p className="text-xs text-muted-foreground">{c.phone}</p>
                        )}
                        {!c.email && !c.phone && (
                          <span className="text-xs text-muted-foreground/40">—</span>
                        )}
                      </div>
                    </td>

                    {/* SIC Code */}
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {c.sicCode ? (
                        <span className="text-xs font-mono">{c.sicCode}</span>
                      ) : (
                        <span className="text-muted-foreground/40 text-xs">—</span>
                      )}
                    </td>

                    {/* Waste Licence */}
                    <td className="px-4 py-3 hidden xl:table-cell">
                      {c.wasteLicence ? (
                        <span className="text-xs font-mono text-green-700 dark:text-green-400">
                          {c.wasteLicence}
                        </span>
                      ) : (
                        <span className="text-muted-foreground/40 text-xs">—</span>
                      )}
                    </td>

                    {/* VAT Reg No */}
                    <td className="px-4 py-3 hidden xl:table-cell">
                      {c.vatRegNo ? (
                        <span className="text-xs">{c.vatRegNo}</span>
                      ) : (
                        <span className="text-muted-foreground/40 text-xs">—</span>
                      )}
                    </td>

                    {/* VAT % */}
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {c.vatPercentage ? (
                        <Badge variant="outline" className="text-xs font-mono">
                          {c.vatPercentage}%
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground/40 text-xs">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setLocation(`/customers/${c.id}/edit`)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteId(c.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <p className="text-xs text-muted-foreground text-right">
          Showing {filtered.length} of {customers.length} customers
        </p>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete customer?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete{" "}
              <strong>{customerToDelete?.name}</strong>. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
