import NavigationHeader from "@/components/navigation-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Package } from "lucide-react";

export default function Inventory() {
  return (
    <div className="min-h-screen bg-kitchen-gray">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="text-kitchen-blue mr-3" />
              Inventory Tracking
            </CardTitle>
            <CardDescription>
              Track and manage your labeled inventory items
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">Inventory tracking feature</p>
              <p className="text-sm text-gray-400">This feature will be implemented in a future version</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
