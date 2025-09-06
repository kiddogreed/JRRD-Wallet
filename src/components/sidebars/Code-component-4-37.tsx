import { Home, CreditCard, User, QrCode, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { cn } from "../ui/utils";
import type { User as UserType } from "../../App";

type CustomerSidebarProps = {
  currentView: 'dashboard' | 'transactions' | 'profile' | 'qr';
  onViewChange: (view: 'dashboard' | 'transactions' | 'profile' | 'qr') => void;
  user: UserType;
  onLogout: () => void;
};

const menuItems = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: Home },
  { id: 'transactions' as const, label: 'Transactions', icon: CreditCard },
  { id: 'profile' as const, label: 'Profile', icon: User },
  { id: 'qr' as const, label: 'QR Payment', icon: QrCode },
];

export function CustomerSidebar({ currentView, onViewChange, user, onLogout }: CustomerSidebarProps) {
  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6">
        <h1 className="text-primary">SecureBank</h1>
        <p className="text-muted-foreground">Digital Banking</p>
      </div>
      
      <div className="px-4 mb-4">
        <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-lg">
          <Avatar className="h-10 w-10">
            <AvatarImage src={user.profilePicture} />
            <AvatarFallback>
              {user.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{user.name}</p>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">Customer</Badge>
            </div>
          </div>
        </div>
      </div>
      
      <Separator />
      
      <nav className="flex-1 px-4 py-4 space-y-2">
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
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground"
          onClick={onLogout}
        >
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
        <p className="text-muted-foreground mt-2">© 2025 SecureBank</p>
      </div>
    </div>
  );
}