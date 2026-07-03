import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useListCompanies } from "@/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Building2, Search, PlusCircle, MapPin, Globe } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export default function CompaniesList() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("");
  const [, setLocation] = useLocation();
  const { data: companies, isLoading } = useListCompanies({
    q: search || undefined,
    status: statusFilter || undefined,
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-1 gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search companies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex border rounded-md overflow-hidden shrink-0">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value as any)}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  statusFilter === opt.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-background hover:bg-muted text-muted-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <Link href="/companies/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Company
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden">
              <CardContent className="p-0">
                <Skeleton className="h-32 w-full rounded-none" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : companies && companies.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <Card
              key={company.id}
              className={`overflow-hidden cursor-pointer hover-elevate transition-all duration-200 group ${
                company.status === "inactive" ? "opacity-60" : ""
              }`}
              onClick={() => setLocation(`/companies/${company.id}`)}
            >
              <div
                className="h-24 w-full relative bg-muted"
                style={{ backgroundColor: company.brandColor || undefined }}
              >
                <div className="absolute top-2 right-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    company.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-200 text-gray-600"
                  }`}>
                    {company.status === "active" ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="absolute -bottom-6 left-4">
                  <div className="w-12 h-12 rounded-lg bg-card border-2 border-card shadow-sm flex items-center justify-center overflow-hidden">
                    {company.logoUrl ? (
                      <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </div>
              <CardContent className="pt-10 pb-4 px-4">
                <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
                  {company.name}
                </h3>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2 truncate">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {[company.city, company.country].filter(Boolean).join(", ") || "No location set"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 truncate">
                    <Globe className="w-4 h-4 shrink-0" />
                    <span className="truncate">{company.website || "No website"}</span>
                  </div>
                </div>
                <div className="mt-4 text-xs text-muted-foreground border-t pt-4">
                  Added {format(new Date(company.createdAt), "MMM d, yyyy")}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed rounded-lg bg-card/50">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No companies found</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            {search || statusFilter
              ? "We couldn't find any companies matching your filters. Try adjusting your search."
              : "Get started by adding your first company to the portal. You'll then be able to generate branded documents for them."}
          </p>
          <Link href="/companies/new">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Company
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
