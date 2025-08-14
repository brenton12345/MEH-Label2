import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { History, Printer, Drumstick, Leaf, Fish } from "lucide-react";
import type { Label } from "@shared/schema";

const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case "proteins":
      return Drumstick;
    case "produce":
      return Leaf;
    case "seafood":
      return Fish;
    default:
      return Drumstick;
  }
};

const getCategoryColor = (category: string) => {
  switch (category.toLowerCase()) {
    case "proteins":
      return "text-kitchen-blue bg-kitchen-blue bg-opacity-10";
    case "produce":
      return "text-kitchen-green bg-kitchen-green bg-opacity-10";
    case "seafood":
      return "text-kitchen-orange bg-kitchen-orange bg-opacity-10";
    default:
      return "text-kitchen-blue bg-kitchen-blue bg-opacity-10";
  }
};

export default function RecentLabels() {
  const { data: recentLabels = [], isLoading } = useQuery<Label[]>({
    queryKey: ["/api/labels", "recent"],
    queryFn: async () => {
      const response = await fetch("/api/labels?recent=true&limit=10");
      if (!response.ok) throw new Error("Failed to fetch recent labels");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <History className="text-kitchen-blue mr-3" />
            Recent Labels
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-gray-200">
        <CardTitle className="flex items-center">
          <History className="text-kitchen-blue mr-3" />
          Recent Labels
        </CardTitle>
        <CardDescription>
          Recently printed food safety labels
        </CardDescription>
      </CardHeader>
      
      {recentLabels.length === 0 ? (
        <CardContent className="p-6">
          <div className="text-center text-gray-500">
            <History className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No labels have been created yet</p>
            <p className="text-sm">Start by creating your first food safety label</p>
          </div>
        </CardContent>
      ) : (
        <div className="divide-y divide-gray-200">
          {recentLabels.map((label) => {
            const IconComponent = getCategoryIcon("proteins"); // Default to proteins for now
            const colorClass = getCategoryColor("proteins");
            
            return (
              <div key={label.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900" data-testid={`label-name-${label.id}`}>
                        {label.foodItemName}
                      </h4>
                      <p className="text-sm text-gray-600">
                        <span data-testid={`label-prep-date-${label.id}`}>
                          Prep: {new Date(label.prepDate).toLocaleDateString()}
                        </span>
                        {label.weight && (
                          <>
                            {" • "}
                            <span data-testid={`label-weight-${label.id}`}>
                              Weight: {label.weight}
                            </span>
                          </>
                        )}
                        {label.portions && (
                          <>
                            {" • "}
                            <span data-testid={`label-portions-${label.id}`}>
                              Portions: {label.portions}
                            </span>
                          </>
                        )}
                        {label.notes && (
                          <>
                            {" • "}
                            <span data-testid={`label-notes-${label.id}`}>
                              Notes: {label.notes}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" data-testid={`label-quantity-${label.id}`}>
                      {label.quantity} label{label.quantity !== 1 ? 's' : ''}
                    </Badge>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      data-testid={`button-reprint-${label.id}`}
                    >
                      <Printer className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {recentLabels.length > 0 && (
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <Button 
            variant="ghost" 
            className="w-full text-kitchen-blue hover:text-kitchen-blue-light"
            data-testid="button-view-all-labels"
          >
            View All Recent Labels
          </Button>
        </div>
      )}
    </Card>
  );
}
