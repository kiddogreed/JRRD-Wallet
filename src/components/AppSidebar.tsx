import { Home, CreditCard, User, QrCode } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "./ui/utils";

type SidebarProps = {
  currentView: 'dashboard' | 'transactions' | 'profile' | 'qr';
  onViewChange: (view: 'dashboard' | 'transactions' | 'profile' | 'qr') => void;
};

const menuItems = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: Home },
  { id: 'transactions' as const, label: 'Transactions', icon: CreditCard },
  { id: 'profile' as const, label: 'Profile', icon: User },
  { id: 'qr' as const, label: 'QR Payment', icon: QrCode },
];

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6">
        <h1 className="text-primary">SecureBank</h1>
        <p className="text-muted-foreground">Digital Banking</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant={currentView === item.id ? "default" : "ghost"}
              className={cn(
                "w-full justify-start gap-3",
                currentView === item.id && "bg-primary text-primary-foreground"
              )}
              onClick={() => onViewChange(item.id)}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-border">
        <p className="text-muted-foreground">© 2025 SecureBank</p>
      </div>
    </div>
  );
}