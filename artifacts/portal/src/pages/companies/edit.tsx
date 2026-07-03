import { useLocation, useParams } from "wouter";
import { useGetCompany, useUpdateCompany, getGetCompanyQueryKey, getListCompaniesQueryKey } from "@/api-client-react";
import { CompanyForm } from "@/components/company-form";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditCompany() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: company, isLoading } = useGetCompany(id, {
    query: { enabled: !!id, queryKey: getGetCompanyQueryKey(id) }
  });
  
  const updateCompany = useUpdateCompany();

  const onSubmit = (data: any) => {
    updateCompany.mutate(
      { id, data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCompanyQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
          toast({
            title: "Company updated",
            description: "Changes have been saved successfully.",
          });
          setLocation(`/companies/${id}`);
        },
        onError: (error: any) => {
          toast({
            title: "Error updating company",
            description: error.message || "An unexpected error occurred.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-md" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <Skeleton className="h-[600px] w-full rounded-xl" />
      </div>
    );
  }

  if (!company) {
    return <div>Company not found</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => setLocation(`/companies/${id}`)}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Edit Company</h1>
          <p className="text-muted-foreground">Update details for {company.name}.</p>
        </div>
      </div>

      <div className="bg-card border rounded-xl p-6 shadow-sm">
        <CompanyForm 
          initialData={company}
          onSubmit={onSubmit} 
          isSubmitting={updateCompany.isPending} 
        />
      </div>
    </div>
  );
}
