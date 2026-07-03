import { useState } from "react";
import {
  useListCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  useListProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  getListCategoriesQueryKey,
  getListProductsQueryKey,
  Category,
  Product,
} from "@/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, Pencil, Trash2, Tag, Package, Search, ChevronRight } from "lucide-react";

const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});
type CategoryFormValues = z.infer<typeof categorySchema>;

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  sku: z.string().optional(),
  unit: z.string().optional(),
  ewcCode: z.string().optional(),
});
type ProductFormValues = z.infer<typeof productSchema>;

function CategoryForm({
  defaultValues,
  onSubmit,
  isSubmitting,
}: {
  defaultValues?: Partial<CategoryFormValues>;
  onSubmit: (v: CategoryFormValues) => void;
  isSubmitting: boolean;
}) {
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", ...defaultValues },
  });
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem>
            <FormLabel>Category Name *</FormLabel>
            <FormControl><Input placeholder="e.g. Copper" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl><Textarea placeholder="Optional description..." className="min-h-[80px]" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <DialogFooter>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Category"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

function ProductForm({
  defaultValues,
  onSubmit,
  isSubmitting,
}: {
  defaultValues?: Partial<ProductFormValues>;
  onSubmit: (v: ProductFormValues) => void;
  isSubmitting: boolean;
}) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", description: "", sku: "", unit: "", ewcCode: "", ...defaultValues },
  });
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem>
            <FormLabel>Product Name *</FormLabel>
            <FormControl><Input placeholder="e.g. Greasy Bright Wire" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="sku" render={({ field }) => (
            <FormItem>
              <FormLabel>SKU</FormLabel>
              <FormControl><Input placeholder="e.g. CU-001" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="unit" render={({ field }) => (
            <FormItem>
              <FormLabel>Unit</FormLabel>
              <FormControl><Input placeholder="e.g. kg, tonne, each" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <FormField control={form.control} name="ewcCode" render={({ field }) => (
          <FormItem>
            <FormLabel>EWC Code</FormLabel>
            <FormControl>
              <Input placeholder="e.g. 17 04 01" {...field} />
            </FormControl>
            <p className="text-xs text-muted-foreground">
              European Waste Catalogue code for this material (e.g. 17 04 01 for copper).
            </p>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl><Textarea placeholder="Optional description..." className="min-h-[80px]" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <DialogFooter>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Product"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export default function ProductsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [catSearch, setCatSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  const [catDialog, setCatDialog] = useState<{ open: boolean; editing?: Category }>({ open: false });
  const [productDialog, setProductDialog] = useState<{ open: boolean; editing?: Product }>({ open: false });

  const { data: categories, isLoading: catsLoading } = useListCategories({ q: catSearch || undefined });
  const { data: products, isLoading: productsLoading } = useListProducts({
    categoryId: selectedCategory?.id,
    q: productSearch || undefined,
  });

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const invalidateCats = () => queryClient.invalidateQueries({ queryKey: getListCategoriesQueryKey() });
  const invalidateProducts = () => queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });

  const handleSaveCategory = (values: CategoryFormValues) => {
    if (catDialog.editing) {
      updateCategory.mutate(
        { id: catDialog.editing.id, data: values },
        {
          onSuccess: () => { invalidateCats(); setCatDialog({ open: false }); toast({ title: "Category updated" }); },
          onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
        }
      );
    } else {
      createCategory.mutate(
        { data: values },
        {
          onSuccess: (cat) => {
            invalidateCats();
            setCatDialog({ open: false });
            setSelectedCategory(cat);
            toast({ title: "Category created" });
          },
          onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
        }
      );
    }
  };

  const handleDeleteCategory = async (id: string) => {
    deleteCategory.mutate(
      { id },
      {
        onSuccess: () => {
          invalidateCats();
          invalidateProducts();
          if (selectedCategory?.id === id) setSelectedCategory(null);
          toast({ title: "Category deleted" });
        },
        onError: (e: any) => {
          const body = e?.response?.data ?? e;
          const message = body?.message ?? e?.message ?? "An unexpected error occurred.";
          toast({
            title: body?.error === "Category has products" ? "Cannot delete category" : "Error",
            description: message,
            variant: "destructive",
          });
        },
      }
    );
  };

  const handleSaveProduct = (values: ProductFormValues) => {
    if (!selectedCategory) return;
    if (productDialog.editing) {
      updateProduct.mutate(
        { id: productDialog.editing.id, data: { ...values, categoryId: selectedCategory.id } },
        {
          onSuccess: () => { invalidateProducts(); setProductDialog({ open: false }); toast({ title: "Product updated" }); },
          onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
        }
      );
    } else {
      createProduct.mutate(
        { data: { ...values, categoryId: selectedCategory.id } },
        {
          onSuccess: () => { invalidateProducts(); setProductDialog({ open: false }); toast({ title: "Product created" }); },
          onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
        }
      );
    }
  };

  const handleDeleteProduct = (id: string) => {
    deleteProduct.mutate(
      { id },
      {
        onSuccess: () => { invalidateProducts(); toast({ title: "Product deleted" }); },
        onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
      }
    );
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-120px)] animate-in fade-in duration-500">
      {/* Categories Panel */}
      <div className="w-72 shrink-0 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <Tag className="w-4 h-4 text-primary" /> Categories
          </h2>
          <Button size="sm" onClick={() => setCatDialog({ open: true })}>
            <PlusCircle className="w-4 h-4 mr-1" /> Add
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search categories..."
            value={catSearch}
            onChange={(e) => setCatSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <div className="flex-1 overflow-auto space-y-1">
          {catsLoading ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-lg" />)
          ) : categories && categories.length > 0 ? (
            categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => { setSelectedCategory(cat); setProductSearch(""); }}
                className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer border transition-all ${
                  selectedCategory?.id === cat.id
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-card border-border hover:border-primary/40 hover:bg-primary/5"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${selectedCategory?.id === cat.id ? "rotate-90" : ""}`} />
                  <span className="font-medium text-sm truncate">{cat.name}</span>
                </div>
                <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); setCatDialog({ open: true, editing: cat }); }}
                    className={`p-1 rounded hover:bg-white/20 ${selectedCategory?.id === cat.id ? "text-primary-foreground" : "text-muted-foreground"}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className={`p-1 rounded hover:bg-destructive/20 ${selectedCategory?.id === cat.id ? "text-primary-foreground" : "text-muted-foreground"}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete "{cat.name}"?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This category can only be deleted if it has no products assigned to it. If any products exist under this category, the deletion will be blocked — remove or reassign them first.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteCategory(cat.id)} className="bg-destructive text-destructive-foreground">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-sm text-muted-foreground">
              {catSearch ? "No categories found." : "No categories yet. Add one to get started."}
            </div>
          )}
        </div>
      </div>

      {/* Products Panel */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {selectedCategory ? (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-base flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary" />
                  Products — <span className="text-primary">{selectedCategory.name}</span>
                </h2>
                {selectedCategory.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">{selectedCategory.description}</p>
                )}
              </div>
              <Button size="sm" onClick={() => setProductDialog({ open: true })}>
                <PlusCircle className="w-4 h-4 mr-1" /> Add Product
              </Button>
            </div>
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="flex-1 overflow-auto">
              {productsLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
                </div>
              ) : products && products.length > 0 ? (
                <div className="space-y-2">
                  {products.map((product) => (
                    <Card key={product.id} className="group">
                      <CardContent className="p-4 flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium">{product.name}</span>
                            {product.sku && (
                              <span className="text-xs bg-muted px-2 py-0.5 rounded font-mono">{product.sku}</span>
                            )}
                            {product.unit && (
                              <span className="text-xs text-muted-foreground">/ {product.unit}</span>
                            )}
                            {product.ewcCode && (
                              <Badge variant="outline" className="text-xs font-mono">
                                EWC: {product.ewcCode}
                              </Badge>
                            )}
                          </div>
                          {product.description && (
                            <p className="text-sm text-muted-foreground mt-1 truncate">{product.description}</p>
                          )}
                        </div>
                        <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setProductDialog({ open: true, editing: product })}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete "{product.name}"?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="bg-destructive text-destructive-foreground"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 border border-dashed rounded-lg text-center bg-card/50">
                  <Package className="w-8 h-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {productSearch ? "No products match your search." : `No products in ${selectedCategory.name} yet.`}
                  </p>
                  {!productSearch && (
                    <Button size="sm" className="mt-3" onClick={() => setProductDialog({ open: true })}>
                      <PlusCircle className="w-4 h-4 mr-1" /> Add First Product
                    </Button>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <Card className="flex-1 flex items-center justify-center border-dashed bg-card/50">
            <CardContent className="text-center p-12">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Tag className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Select a Category</h3>
              <p className="text-muted-foreground text-sm max-w-xs">
                Choose a category from the left panel to view and manage its products.
              </p>
              {(!categories || categories.length === 0) && !catsLoading && (
                <Button className="mt-4" onClick={() => setCatDialog({ open: true })}>
                  <PlusCircle className="w-4 h-4 mr-2" /> Create First Category
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Category Dialog */}
      <Dialog open={catDialog.open} onOpenChange={(open) => setCatDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{catDialog.editing ? "Edit Category" : "New Category"}</DialogTitle>
          </DialogHeader>
          <CategoryForm
            key={catDialog.editing?.id ?? "new-cat"}
            defaultValues={catDialog.editing ? { name: catDialog.editing.name, description: catDialog.editing.description ?? "" } : undefined}
            onSubmit={handleSaveCategory}
            isSubmitting={createCategory.isPending || updateCategory.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Product Dialog */}
      <Dialog open={productDialog.open} onOpenChange={(open) => setProductDialog({ open })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {productDialog.editing ? "Edit Product" : `New Product in ${selectedCategory?.name}`}
            </DialogTitle>
          </DialogHeader>
          <ProductForm
            key={productDialog.editing?.id ?? "new-prod"}
            defaultValues={productDialog.editing ? {
              name: productDialog.editing.name,
              description: productDialog.editing.description ?? "",
              sku: productDialog.editing.sku ?? "",
              unit: productDialog.editing.unit ?? "",
              ewcCode: productDialog.editing.ewcCode ?? "",
            } : undefined}
            onSubmit={handleSaveProduct}
            isSubmitting={createProduct.isPending || updateProduct.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
