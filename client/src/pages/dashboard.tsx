import NavigationHeader from "@/components/navigation-header";
import LabelCreationForm from "@/components/label-creation-form";
import RecentLabels from "@/components/recent-labels";
import PrinterStatus from "@/components/printer-status";
import DailyStats from "@/components/daily-stats";
import SafetyAlerts from "@/components/safety-alerts";
import QuickActions from "@/components/quick-actions";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-kitchen-gray">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            <LabelCreationForm />
            <RecentLabels />
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            <PrinterStatus />
            <DailyStats />
            <SafetyAlerts />
            <QuickActions />
          </div>
          
        </div>
      </div>
    </div>
  );
}
