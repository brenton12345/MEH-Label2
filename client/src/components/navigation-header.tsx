import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Utensils, Settings, Menu } from "lucide-react";
import MobileMenu from "./mobile-menu";

interface NavigationHeaderProps {
  printerConnected?: boolean;
  printerName?: string;
  onSettingsClick?: () => void;
}

export default function NavigationHeader({ 
  printerConnected = true, 
  printerName = "Thermal Printer Connected",
  onSettingsClick 
}: NavigationHeaderProps) {
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Utensils className="text-kitchen-blue text-2xl" data-testid="logo-icon" />
              <h1 className="text-xl font-bold text-gray-900" data-testid="app-title">
                KitchenLabel Pro
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm">
                <div 
                  className={`w-2 h-2 rounded-full ${printerConnected ? 'bg-kitchen-green' : 'bg-red-500'}`}
                  data-testid="printer-status-indicator"
                />
                <span className="text-gray-600 hidden sm:inline" data-testid="printer-status-text">
                  {printerName}
                </span>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={onSettingsClick}
                data-testid="button-settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setShowMobileMenu(true)}
                data-testid="button-mobile-menu"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <MobileMenu 
        isOpen={showMobileMenu} 
        onClose={() => setShowMobileMenu(false)} 
      />
    </>
  );
}
