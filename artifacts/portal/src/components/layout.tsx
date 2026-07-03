import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Building2,
  FileText,
  PlusCircle,
  Package,
  Users,
} from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/companies", label: "Companies", icon: Building2 },
    { href: "/customers", label: "Customers", icon: Users },
    { href: "/products", label: "Products", icon: Package },
    { href: "/documents", label: "Documents", icon: FileText },
  ];

  const pageTitle = (() => {
    if (location === "/") return "Dashboard";
    if (location === "/companies") return "Companies";
    if (location === "/companies/new") return "New Company";
    if (location.match(/^\/companies\/[^/]+\/edit$/)) return "Edit Company";
    if (location.match(/^\/companies\/[^/]+$/)) return "Company Details";
    if (location === "/customers") return "Customers";
    if (location === "/customers/new") return "Add Customer";
    if (location.match(/^\/customers\/[^/]+\/edit$/)) return "Edit Customer";
    if (location === "/products") return "Products";
    if (location === "/documents") return "Documents";
    if (location === "/documents/new") return "New Document";
    if (location.match(/^\/documents\/[^/]+$/)) return "Document Details";
    return "";
  })();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r border-sidebar-border bg-sidebar">
          <SidebarHeader className="h-20 flex items-center px-5 border-b border-sidebar-border">
            <Link href="/" className="flex items-center gap-3 w-full">
              <img
                src={`${basePath}/lml-logo.png`}
                alt="Leicester Metals Ltd"
                className="h-12 w-auto object-contain flex-shrink-0"
              />
              <div className="leading-tight min-w-0">
                <div className="text-sm font-bold text-white tracking-wide uppercase">LML CRM</div>
                <div className="text-xs text-white/60 tracking-wide">Leicester Metals Ltd</div>
              </div>
            </Link>
          </SidebarHeader>

          <SidebarContent className="p-4 gap-4">
            <div>
              <Link href="/documents/new" className="w-full">
                <div
                  className="w-full flex items-center justify-center gap-2 h-10 rounded-md font-semibold text-sm transition-all cursor-pointer shadow-sm"
                  style={{ backgroundColor: "hsl(80 54% 36%)", color: "#fff" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "hsl(82 51% 42%)")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "hsl(80 54% 36%)")}
                >
                  <PlusCircle className="w-4 h-4" />
                  New Document
                </div>
              </Link>
            </div>

            <SidebarMenu>
              {navItems.map((item) => {
                const isActive =
                  location === item.href ||
                  (item.href !== "/" && location.startsWith(item.href));
                return (
                  <SidebarMenuItem key={item.href}>
                    <Link href={item.href} className="w-full">
                      <SidebarMenuButton
                        isActive={isActive}
                        className="w-full justify-start h-10"
                        tooltip={item.label}
                      >
                        <item.icon className="w-5 h-5 mr-2 flex-shrink-0" />
                        <span className="font-medium">{item.label}</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-4 border-t border-sidebar-border">
            <div className="flex items-center gap-3 px-2 py-1">
              <div className="w-7 h-7 rounded-full bg-green-700 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold ring-1 ring-white/20">
                L
              </div>
              <div className="min-w-0 flex-1 text-left">
                <div className="text-xs font-semibold text-sidebar-foreground truncate">Leicester Metals Ltd</div>
                <div className="text-[10px] text-sidebar-foreground/50">LML CRM</div>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 flex items-center px-6 border-b bg-card gap-4 shadow-sm">
            <SidebarTrigger className="md:hidden" />
            <div className="w-1 h-6 rounded-full" style={{ backgroundColor: "hsl(80 54% 36%)" }} />
            <h1 className="text-lg font-bold tracking-tight text-foreground">{pageTitle}</h1>
          </header>
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
