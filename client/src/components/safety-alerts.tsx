import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, Thermometer } from "lucide-react";
import type { Label } from "@shared/schema";

export default function SafetyAlerts() {
  const { data: expiringItems = [], isLoading } = useQuery<Label[]>({
    queryKey: ["/api/safety-alerts"],
    queryFn: async () => {
      const response = await fetch("/api/safety-alerts?hours=24");
      if (!response.ok) throw new Error("Failed to fetch safety alerts");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="text-kitchen-orange mr-3" />
            Safety Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="animate-pulse p-3 bg-gray-100 rounded-lg">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getTimeUntilExpiry = (useByDate: string) => {
    const now = new Date();
    const expiry = new Date(useByDate);
    const diffInHours = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''}`;
    } else {
      const diffInDays = Math.ceil(diffInHours / 24);
      return `${diffInDays} day${diffInDays !== 1 ? 's' : ''}`;
    }
  };

  const getAlertIcon = (index: number) => {
    return index % 2 === 0 ? Clock : Thermometer;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <AlertTriangle className="text-kitchen-orange mr-3" />
          Safety Alerts
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {expiringItems.length === 0 ? (
          <div className="text-center text-gray-500 py-6">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No items expiring soon</p>
            <p className="text-sm">All items are within safe use dates</p>
          </div>
        ) : (
          <div className="space-y-3">
            {expiringItems.slice(0, 5).map((item, index) => {
              const IconComponent = getAlertIcon(index);
              
              return (
                <div 
                  key={item.id} 
                  className="p-3 bg-kitchen-orange bg-opacity-10 rounded-lg border-l-4 border-kitchen-orange"
                  data-testid={`safety-alert-${item.id}`}
                >
                  <div className="flex items-start space-x-3">
                    <IconComponent className="text-kitchen-orange mt-1 h-4 w-4" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900" data-testid={`alert-item-${item.id}`}>
                        {item.foodItemName}
                      </p>
                      <p className="text-xs text-gray-600" data-testid={`alert-time-${item.id}`}>
                        Expires in {getTimeUntilExpiry(item.useByDate)} 
                        ({new Date(item.useByDate).toLocaleDateString()})
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {expiringItems.length > 5 && (
              <div className="pt-2">
                <Button 
                  variant="ghost" 
                  className="w-full text-kitchen-blue hover:text-kitchen-blue-light"
                  data-testid="button-view-all-alerts"
                >
                  View All Alerts ({expiringItems.length - 5} more)
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
