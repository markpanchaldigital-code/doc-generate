import { useRef } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CompanyInput } from "@/api-client-react";
import { Building2, Save, Upload, X, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useUpload } from "@workspace/object-storage-web";

const companySchema = z.object({
  name: z.string().min(1, "Company name is required"),
  registrationNumber: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  postcode: z.string().optional(),
  country: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  website: z.string().url("Invalid URL").optional().or(z.literal("")),
  vatNumber: z.string().optional(),
  wasteLicense: z.string().optional(),
  siteLicenceNo: z.string().optional(),
  eoriNo: z.string().optional(),
  eaPermitNo: z.string().optional(),
  logoUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  brandColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid hex color code").optional().or(z.literal("")),
  accentColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid hex color code").optional().or(z.literal("")),
  footerNote: z.string().optional(),
  status: z.enum(["active", "inactive"]).default("active"),
});

type CompanyFormValues = z.infer<typeof companySchema>;

interface CompanyFormProps {
  initialData?: Partial<CompanyInput>;
  onSubmit: (data: CompanyFormValues) => void;
  isSubmitting: boolean;
}

export function CompanyForm({ initialData, onSubmit, isSubmitting }: CompanyFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: initialData?.name || "",
      registrationNumber: initialData?.registrationNumber || "",
      addressLine1: initialData?.addressLine1 || "",
      addressLine2: initialData?.addressLine2 || "",
      city: initialData?.city || "",
      postcode: initialData?.postcode || "",
      country: initialData?.country || "",
      phone: initialData?.phone || "",
      email: initialData?.email || "",
      website: initialData?.website || "",
      vatNumber: initialData?.vatNumber || "",
      wasteLicense: initialData?.wasteLicense || "",
      siteLicenceNo: (initialData as any)?.siteLicenceNo || "",
      eoriNo: (initialData as any)?.eoriNo || "",
      eaPermitNo: (initialData as any)?.eaPermitNo || "",
      logoUrl: initialData?.logoUrl || "",
      brandColor: initialData?.brandColor || "",
      accentColor: initialData?.accentColor || "",
      footerNote: initialData?.footerNote || "",
      status: (initialData as any)?.status || "active",
    },
  });

  const logoUrl = form.watch("logoUrl");
  const brandColor = form.watch("brandColor");

  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      form.setValue("logoUrl", `/api/storage${response.objectPath}`, { shouldDirty: true });
      form.clearErrors("logoUrl");
    },
  });

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      form.setError("logoUrl", { message: "Please select an image file (PNG, JPG, SVG, etc.)" });
      return;
    }
    await uploadFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium border-b pb-2 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Acme Corp" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="registrationNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Registration Number</FormLabel>
                        <FormControl>
                          <Input placeholder="12345678" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vatNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>VAT Number</FormLabel>
                        <FormControl>
                          <Input placeholder="GB123456789" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium border-b pb-2 mb-4">Contact & Location</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="addressLine1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address Line 1</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Business Road" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="addressLine2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address Line 2</FormLabel>
                      <FormControl>
                        <Input placeholder="Suite 4B" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="London" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="postcode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Postcode</FormLabel>
                        <FormControl>
                          <Input placeholder="SW1A 1AA" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Input placeholder="United Kingdom" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="info@example.com" type="email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="+44 20 7123 4567" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium border-b pb-2 mb-4">Branding</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="logoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Logo</FormLabel>
                      <FormControl>
                        <div className="flex gap-4 items-start">
                          <div className="w-20 h-20 rounded-lg border-2 border-dashed flex-shrink-0 flex items-center justify-center bg-muted overflow-hidden relative group">
                            {logoUrl ? (
                              <>
                                <img
                                  src={logoUrl}
                                  alt="Logo preview"
                                  className="max-w-full max-h-full object-contain"
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                                />
                                <button
                                  type="button"
                                  onClick={() => field.onChange("")}
                                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                  title="Remove logo"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </>
                            ) : (
                              <Building2 className="w-8 h-8 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 space-y-2">
                            <input
                              ref={fileInputRef}
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleLogoFileChange}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isUploading}
                              onClick={() => fileInputRef.current?.click()}
                              className="w-full"
                            >
                              {isUploading ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Uploading…
                                </>
                              ) : (
                                <>
                                  <Upload className="mr-2 h-4 w-4" />
                                  {logoUrl ? "Replace Logo" : "Upload Logo"}
                                </>
                              )}
                            </Button>
                            <Input
                              placeholder="or paste a URL: https://example.com/logo.png"
                              {...field}
                              className="text-xs"
                            />
                            <FormDescription>PNG, JPG, or SVG. Appears on generated PDFs.</FormDescription>
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="brandColor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand Color (Hex)</FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            <Input placeholder="#000000" {...field} />
                            <div 
                              className="w-10 h-10 rounded-md border shrink-0" 
                              style={{ backgroundColor: brandColor && /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(brandColor) ? brandColor : "transparent" }}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="accentColor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Accent Color (Hex)</FormLabel>
                        <FormControl>
                          <Input placeholder="#CCCCCC" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium border-b pb-2 mb-4">Compliance</h3>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="wasteLicense"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Waste Carrier Licence No.</FormLabel>
                      <FormControl>
                        <Input placeholder="CBDU421393" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="siteLicenceNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Site Licence No.</FormLabel>
                        <FormControl>
                          <Input placeholder="LEISMS0049" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="eoriNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>EORI No.</FormLabel>
                        <FormControl>
                          <Input placeholder="GB123456789000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="eaPermitNo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>EA Permit No.</FormLabel>
                      <FormControl>
                        <Input placeholder="EPR/AB1234CD/A001" {...field} />
                      </FormControl>
                      <FormDescription>Environment Agency permit number (shown on inbound waste docs)</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="footerNote"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Standard Footer Note</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Registered in England & Wales. Company No. 12345678" 
                          className="min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>Will appear at the bottom of all generated PDFs</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t">
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="flex items-center gap-4">
                <div>
                  <FormLabel className="text-base">Company Status</FormLabel>
                  <FormDescription>
                    Inactive companies are hidden from document creation
                  </FormDescription>
                </div>
                <FormControl>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={field.value === "active"}
                      onCheckedChange={(checked) => field.onChange(checked ? "active" : "inactive")}
                    />
                    <span className={`text-sm font-medium ${field.value === "active" ? "text-green-600" : "text-muted-foreground"}`}>
                      {field.value === "active" ? "Active" : "Inactive"}
                    </span>
                  </div>
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isSubmitting} size="lg">
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting ? "Saving..." : "Save Company"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
