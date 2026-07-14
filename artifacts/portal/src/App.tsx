import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard";
import ProductsPage from "@/pages/products/index";
import CompaniesList from "@/pages/companies/list";
import NewCompany from "@/pages/companies/new";
import EditCompany from "@/pages/companies/edit";
import CompanyDetail from "@/pages/companies/detail";
import DocumentsList from "@/pages/documents/list";
import NewDocument from "@/pages/documents/new";
import DocumentDetail from "@/pages/documents/detail";
import CustomersList from "@/pages/customers/list";
import CustomerForm from "@/pages/customers/form";

const queryClient = new QueryClient();

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function AppRoutes() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/products" component={ProductsPage} />
        <Route path="/companies" component={CompaniesList} />
        <Route path="/companies/new" component={NewCompany} />
        <Route path="/companies/:id/edit" component={EditCompany} />
        <Route path="/companies/:id" component={CompanyDetail} />
        <Route path="/customers" component={CustomersList} />
        <Route path="/customers/new">
          {() => <CustomerForm />}
        </Route>
        <Route path="/customers/:id/edit">
          {(params) => <CustomerForm customerId={params.id} />}
        </Route>
        <Route path="/documents" component={DocumentsList} />
        <Route path="/documents/new" component={NewDocument} />
        <Route path="/documents/:id/edit" component={NewDocument} />
        <Route path="/documents/:id" component={DocumentDetail} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AppRoutes />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </WouterRouter>
  );
}

export default App;
