import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart } from "lucide-react";

export default function DailyStats() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/stats/daily"],
    queryFn: async () => {
      const response = await fetch("/api/stats/daily");
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart className="text-kitchen-blue mr-3" />
            Today's Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse flex items-center justify-between">
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-6 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <BarChart className="text-kitchen-blue mr-3" />
          Today's Activity
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Labels Printed</span>
          <span className="text-2xl font-bold text-kitchen-blue" data-testid="stat-labels-today">
            {stats?.labelsToday || 0}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Items Labeled</span>
          <span className="text-lg font-semibold text-gray-900" data-testid="stat-items-today">
            {stats?.itemsToday || 0}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Active Staff</span>
          <span className="text-lg font-semibold text-gray-900" data-testid="stat-active-staff">
            {stats?.activeStaff || 0}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
