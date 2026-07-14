import { useLocation, useParams } from "wouter";
import { 
  useGetDocument, 
  useUpdateDocument,
  useDeleteDocument,
  useListProducts,
  getGetDocumentQueryKey,
  getListDocumentsQueryKey,
  getGetCompanyStatsQueryKey,
  getGetDashboardSummaryQueryKey
} from "@/api-client-react";
import { format } from "date-fns";
import { 
  FileText, ArrowLeft, Printer, Download, Trash2, Archive, 
  FileSignature, RefreshCw, Pencil
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { DocumentPDF } from "@/lib/pdf-templates";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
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

export default function DocumentDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: document, isLoading } = useGetDocument(id, {
    query: { enabled: !!id, queryKey: getGetDocumentQueryKey(id) }
  });
  const { data: products = [] } = useListProducts();

  const updateDocument = useUpdateDocument();
  const deleteDocument = useDeleteDocument();

  const handleStatusChange = (newStatus: 'draft' | 'generated' | 'archived') => {
    if (!document) return;
    updateDocument.mutate(
      { id, data: { ...document, status: newStatus } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetDocumentQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          toast({ title: `Document marked as ${newStatus}` });
        },
        onError: (err: any) => {
          toast({ title: "Failed to update status", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  const handleDelete = () => {
    if (!document) return;
    deleteDocument.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetCompanyStatsQueryKey(document.companyId) });
          toast({ title: "Document deleted" });
          setLocation("/documents");
        },
        onError: (err: any) => {
          toast({ title: "Failed to delete", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-[800px] w-full" />
      </div>
    );
  }

  if (!document || !document.company) {
    return <div>Document not found</div>;
  }

  return (
    <div className="space-y-6 h-[calc(100vh-120px)] flex flex-col animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4 bg-card p-4 border rounded-xl shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/documents")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold">{document.title}</h1>
              <div className={`text-xs font-medium capitalize px-2.5 py-0.5 rounded-full ${
                document.status === 'generated' ? 'bg-green-100 text-green-800' :
                document.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {document.status}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {document.reference} • {document.company.name} • {format(new Date(document.createdAt), 'MMM d, yyyy')}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setLocation(`/documents/${id}/edit`)}>
            <Pencil className="w-4 h-4 mr-2" /> Edit
          </Button>
          {document.status === 'draft' && (
            <Button onClick={() => handleStatusChange('generated')} className="bg-green-600 hover:bg-green-700 text-white">
              <FileSignature className="w-4 h-4 mr-2" /> Mark as Generated
            </Button>
          )}
          {document.status === 'generated' && (
            <Button variant="outline" onClick={() => handleStatusChange('archived')}>
              <Archive className="w-4 h-4 mr-2" /> Archive
            </Button>
          )}
          {document.status === 'archived' && (
            <Button variant="outline" onClick={() => handleStatusChange('generated')}>
              <RefreshCw className="w-4 h-4 mr-2" /> Restore
            </Button>
          )}

          <PDFDownloadLink
            document={<DocumentPDF document={document} company={document.company} products={products} />}
            fileName={`${document.reference}.pdf`}
          >
            {/* @ts-ignore */}
            {({ loading }) => (
              <Button variant="secondary" disabled={loading}>
                <Download className="w-4 h-4 mr-2" /> {loading ? 'Preparing...' : 'Download PDF'}
              </Button>
            )}
          </PDFDownloadLink>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="icon">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Document</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {document.reference}? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="flex-1 bg-muted/30 border rounded-xl overflow-hidden shadow-inner">
        <PDFViewer width="100%" height="100%" className="border-0">
          <DocumentPDF document={document} company={document.company} products={products} />
        </PDFViewer>
      </div>
    </div>
  );
}
