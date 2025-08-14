import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, Thermometer } from "lucide-react";
import type { Label } from "@shared/schema";

export default function SafetyAlerts() {
  const { data: recentLabels = [], isLoading } = useQuery<Label[]>({
    queryKey: ["/api/labels"],
    queryFn: async () => {
      const response = await fetch("/api/labels");
      if (!response.ok) throw new Error("Failed to fetch labels");
      const labels = await response.json();
      return labels.slice(0, 5); // Show recent 5 labels
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <AlertTriangle className="text-kitchen-orange mr-3" />
            Recent Labels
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

  // Removed use by date functionality

  const getAlertIcon = (index: number) => {
    return index % 2 === 0 ? Clock : Thermometer;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="text-kitchen-blue mr-3" />
          Recent Labels
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {recentLabels.length === 0 ? (
          <div className="text-center text-gray-500 py-6">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No recent labels</p>
            <p className="text-sm">Create labels to see them here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentLabels.map((item, index) => {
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
                        From {item.storageLocationName} - {item.preparedByName}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
            
            <div className="pt-2">
              <Button 
                variant="ghost" 
                className="w-full text-kitchen-blue hover:text-kitchen-blue-light"
                data-testid="button-view-all-labels"
              >
                View All Recent Labels
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
