import { useParams, Link, useLocation } from "wouter";
import { 
  useGetCompany, 
  useGetCompanyStats, 
  useListDocuments, 
  useDeleteCompany,
  getGetCompanyQueryKey,
  getGetCompanyStatsQueryKey,
  getListDocumentsQueryKey,
  getListCompaniesQueryKey
} from "@/api-client-react";
import { 
  Building2, MapPin, Globe, Phone, Mail, FileText, PlusCircle, 
  Settings, Trash2, Edit, FileBox, FileSignature
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function CompanyDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: company, isLoading: loadingCompany } = useGetCompany(id, {
    query: { enabled: !!id, queryKey: getGetCompanyQueryKey(id) }
  });

  const { data: stats, isLoading: loadingStats } = useGetCompanyStats(id, {
    query: { enabled: !!id, queryKey: getGetCompanyStatsQueryKey(id) }
  });

  const { data: documents, isLoading: loadingDocs } = useListDocuments({ companyId: id }, {
    query: { enabled: !!id, queryKey: getListDocumentsQueryKey({ companyId: id }) }
  });

  const deleteCompany = useDeleteCompany();

  const handleDelete = () => {
    deleteCompany.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
          toast({ title: "Company deleted successfully" });
          setLocation("/companies");
        },
        onError: (err: any) => {
          toast({ 
            title: "Failed to delete company", 
            description: err.message,
            variant: "destructive"
          });
        }
      }
    );
  };

  if (loadingCompany) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-[200px] w-full rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-[300px] col-span-1 rounded-xl" />
          <Skeleton className="h-[300px] col-span-2 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!company) {
    return <div>Company not found</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div 
        className="h-32 w-full rounded-xl relative border"
        style={{ backgroundColor: company.brandColor || "hsl(var(--muted))" }}
      >
        <div className="absolute -bottom-10 left-6 flex items-end gap-6 w-[calc(100%-3rem)] justify-between">
          <div className="flex items-end gap-4">
            <div className="w-24 h-24 rounded-xl bg-card border-4 border-card shadow-sm flex items-center justify-center overflow-hidden">
              {company.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-10 h-10 text-muted-foreground" />
              )}
            </div>
            <div className="mb-2">
              <h1 className="text-3xl font-bold text-foreground drop-shadow-sm bg-card/80 backdrop-blur-sm px-3 py-1 rounded-lg inline-block">
                {company.name}
              </h1>
            </div>
          </div>
          <div className="mb-2 flex gap-2">
            <Link href={`/documents/new?companyId=${company.id}`}>
              <Button variant="secondary" className="shadow-sm">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Document
              </Button>
            </Link>
            <Link href={`/companies/${company.id}/edit`}>
              <Button variant="outline" className="bg-card hover:bg-muted shadow-sm">
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            </Link>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon" className="shadow-sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete {company.name} and all associated documents. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      <div className="pt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-6 col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  {company.addressLine1 ? (
                    <>
                      <div>{company.addressLine1}</div>
                      {company.addressLine2 && <div>{company.addressLine2}</div>}
                      <div>{[company.city, company.postcode].filter(Boolean).join(", ")}</div>
                      <div>{company.country}</div>
                    </>
                  ) : (
                    <span className="text-muted-foreground italic">No address provided</span>
                  )}
                </div>
              </div>
              
              {company.email && (
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                  <a href={`mailto:${company.email}`} className="hover:underline text-primary">{company.email}</a>
                </div>
              )}
              
              {company.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                  <a href={`tel:${company.phone}`} className="hover:underline text-primary">{company.phone}</a>
                </div>
              )}
              
              {company.website && (
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:underline text-primary">
                    {company.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Compliance & Identifiers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Registration Number</div>
                <div className="font-medium">{company.registrationNumber || "—"}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">VAT Number</div>
                <div className="font-medium">{company.vatNumber || "—"}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Waste License</div>
                <div className="font-medium">{company.wasteLicense || "—"}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Document Stats</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingStats ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ) : stats ? (
                <div className="space-y-4">
                  <div className="text-2xl font-bold">{stats.totalDocuments} <span className="text-sm font-normal text-muted-foreground">total documents</span></div>
                  {stats.byType.length > 0 && (
                    <div className="space-y-2 pt-2 border-t">
                      {stats.byType.map((t) => (
                        <div key={t.type} className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">{t.label}</span>
                          <span className="font-medium">{t.count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="col-span-1 md:col-span-2">
          <Card className="h-full border-t-4" style={{ borderTopColor: company.brandColor || "hsl(var(--primary))" }}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Recent Documents</CardTitle>
              <Link href={`/documents?companyId=${company.id}`}>
                <Button variant="ghost" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {loadingDocs ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : documents && documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.slice(0, 10).map((doc) => (
                    <Link key={doc.id} href={`/documents/${doc.id}`} className="block">
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                            {doc.status === 'draft' ? <FileSignature className="w-5 h-5" /> : 
                             doc.status === 'archived' ? <FileBox className="w-5 h-5" /> : 
                             <FileText className="w-5 h-5" />}
                          </div>
                          <div>
                            <h4 className="font-medium text-foreground">{doc.title}</h4>
                            <p className="text-xs text-muted-foreground flex items-center gap-2">
                              <span>{doc.reference}</span>
                              <span>•</span>
                              <span>{doc.type}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-xs font-medium capitalize px-2 py-1 rounded-full inline-block ${
                            doc.status === 'generated' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                            doc.status === 'draft' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                            'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                          }`}>
                            {doc.status}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No documents generated yet.</p>
                  <Link href={`/documents/new?companyId=${company.id}`}>
                    <Button variant="outline" className="mt-4">
                      Create First Document
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
