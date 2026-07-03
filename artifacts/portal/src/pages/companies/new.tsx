import { useLocation } from "wouter";
import { useCreateCompany, getListCompaniesQueryKey, getGetDashboardSummaryQueryKey } from "@/api-client-react";
import { CompanyForm } from "@/components/company-form";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NewCompany() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const createCompany = useCreateCompany();

  const onSubmit = (data: any) => {
    createCompany.mutate(
      { data },
      {
        onSuccess: (company) => {
          queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({
            title: "Company created",
            description: `${company.name} has been added successfully.`,
          });
          setLocation(`/companies/${company.id}`);
        },
        onError: (error: any) => {
          toast({
            title: "Error creating company",
            description: error.message || "An unexpected error occurred.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => setLocation("/companies")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Add New Company</h1>
          <p className="text-muted-foreground">Enter the details for the new company.</p>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <CompanyForm 
          onSubmit={onSubmit} 
          isSubmitting={createCompany.isPending} 
        />
      </div>
    </div>
  );
}
