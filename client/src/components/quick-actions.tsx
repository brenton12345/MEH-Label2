import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Zap, Database, MapPin, TrendingUp, Settings, ChevronRight } from "lucide-react";

const quickActions = [
  {
    href: "/food-database",
    icon: Database,
    label: "Food Database",
    description: "Manage food items and shelf-life settings",
  },
  {
    href: "/storage-locations",
    icon: MapPin,
    label: "Storage Locations",
    description: "Manage kitchen storage locations",
  },
  {
    href: "/reports",
    icon: TrendingUp,
    label: "Compliance Reports",
    description: "View HACCP compliance reports",
  },
  {
    href: "/settings",
    icon: Settings,
    label: "Admin Settings",
    description: "Configure system settings",
  },
];

export default function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Zap className="text-kitchen-blue mr-3" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href}>
            <a data-testid={`link-${action.label.toLowerCase().replace(/\s+/g, '-')}`}>
              <Button
                variant="outline"
                className="w-full justify-between p-3 h-auto"
              >
                <div className="flex items-center space-x-3 text-left">
                  <action.icon className="h-5 w-5 text-kitchen-blue" />
                  <div>
                    <div className="font-medium text-gray-900">{action.label}</div>
                    <div className="text-xs text-gray-500">{action.description}</div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </Button>
            </a>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
