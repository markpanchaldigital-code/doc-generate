import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useListDocuments, useListCompanies, useListDocumentTypes } from "@/api-client-react";
import { format } from "date-fns";
import { 
  FileText, PlusCircle, Search, Filter,
  FileSignature, FileBox, MoreVertical, Eye, Printer, Download, Trash2 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListDocumentsStatus } from "@/api-client-react";

export default function DocumentsList() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [companyId, setCompanyId] = useState<string>("all");
  const [type, setType] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");

  const { data: companies } = useListCompanies();
  const { data: docTypes } = useListDocumentTypes();
  
  const queryParams: any = {};
  if (search) queryParams.q = search;
  if (companyId && companyId !== "all") queryParams.companyId = companyId;
  if (type && type !== "all") queryParams.type = type;
  if (status && status !== "all") queryParams.status = status as ListDocumentsStatus;

  const { data: documents, isLoading } = useListDocuments(queryParams);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-1 flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={companyId} onValueChange={setCompanyId}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Companies" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Companies</SelectItem>
              {companies?.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {docTypes?.map(t => (
                <SelectItem key={t.key} value={t.key}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Drafts</SelectItem>
              <SelectItem value="generated">Generated</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Link href="/documents/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Document
          </Button>
        </Link>
      </div>

      <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Reference / Title</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-10 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-full" /></TableCell>
                </TableRow>
              ))
            ) : documents && documents.length > 0 ? (
              documents.map((doc) => (
                <TableRow key={doc.id} className="cursor-pointer hover:bg-muted/50" onClick={(e) => {
                  // Prevent navigation if clicking on actions dropdown
                  if ((e.target as HTMLElement).closest('[data-actions]')) return;
                  setLocation(`/documents/${doc.id}`);
                }}>
                  <TableCell>
                    <div className="font-medium">{doc.reference}</div>
                    <div className="text-sm text-muted-foreground">{doc.title}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{doc.company?.name}</div>
                  </TableCell>
                  <TableCell>
                    {docTypes?.find(t => t.key === doc.type)?.label || doc.type}
                  </TableCell>
                  <TableCell>
                    <div className={`text-xs font-medium capitalize px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 ${
                      doc.status === 'generated' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      doc.status === 'draft' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-800/50 dark:text-gray-400'
                    }`}>
                      {doc.status === 'draft' && <FileSignature className="w-3 h-3" />}
                      {doc.status === 'archived' && <FileBox className="w-3 h-3" />}
                      {doc.status === 'generated' && <FileText className="w-3 h-3" />}
                      {doc.status}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell data-actions>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setLocation(`/documents/${doc.id}`)}>
                          <Eye className="mr-2 h-4 w-4" /> View Details
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                  <div className="flex flex-col items-center justify-center">
                    <FileText className="h-10 w-10 mb-2 opacity-20" />
                    <p>No documents found matching your criteria.</p>
                    {(search || companyId !== 'all' || type !== 'all' || status !== 'all') && (
                      <Button 
                        variant="link" 
                        onClick={() => {
                          setSearch(""); setCompanyId("all"); setType("all"); setStatus("all");
                        }}
                      >
                        Clear filters
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
