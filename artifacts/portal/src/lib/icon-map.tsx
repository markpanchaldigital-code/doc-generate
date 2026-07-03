import { 
  FileText, 
  Building2, 
  LayoutDashboard, 
  PlusCircle, 
  Settings, 
  Menu,
  X,
  FileBox,
  Truck,
  ShieldCheck,
  FileSignature,
  FileSpreadsheet,
  Scale,
  Receipt,
  Recycle,
} from "lucide-react";

export const iconMap: Record<string, React.FC<any>> = {
  FileText,
  Building2,
  LayoutDashboard,
  PlusCircle,
  Settings,
  Menu,
  X,
  FileBox,
  Truck,
  ShieldCheck,
  FileSignature,
  FileSpreadsheet,
  Scale,
  Receipt,
  Recycle,
};

export function getIcon(name: string) {
  return iconMap[name] || FileText;
}
