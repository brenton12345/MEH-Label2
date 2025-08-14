import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Database, MapPin, TrendingUp, Settings, X } from "lucide-react";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const menuItems = [
    { href: "/food-database", icon: Database, label: "Food Database" },
    { href: "/storage-locations", icon: MapPin, label: "Storage Locations" },
    { href: "/reports", icon: TrendingUp, label: "Compliance Reports" },
    { href: "/settings", icon: Settings, label: "Admin Settings" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Menu
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-mobile-menu"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <a 
                className="flex items-center p-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors w-full"
                onClick={onClose}
                data-testid={`link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className="h-5 w-5 mr-3 text-kitchen-blue" />
                {item.label}
              </a>
            </Link>
          ))}
        </nav>
      </DialogContent>
    </Dialog>
  );
}
