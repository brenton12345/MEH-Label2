import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, TestTube } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface PrinterStatusProps {
  isConnected?: boolean;
  model?: string;
  labelsRemaining?: number;
}

export default function PrinterStatus({ 
  isConnected = true, 
  model = "Zebra ZD410",
  labelsRemaining = 847 
}: PrinterStatusProps) {
  const { toast } = useToast();

  const testPrintMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/printer/test", {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Test print sent",
        description: "Check your printer for the test label",
      });
    },
    onError: () => {
      toast({
        title: "Test print failed",
        description: "Unable to send test print to printer",
        variant: "destructive",
      });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Printer className="text-kitchen-blue mr-3" />
          Printer Status
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Connection</span>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-kitchen-green' : 'bg-red-500'}`} />
            <Badge variant={isConnected ? "default" : "destructive"} data-testid="printer-connection-status">
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Printer Model</span>
          <span className="text-sm font-medium text-gray-900" data-testid="printer-model">
            {model}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Label Roll</span>
          <span className="text-sm font-medium text-gray-900" data-testid="labels-remaining">
            {labelsRemaining} remaining
          </span>
        </div>
        
        <div className="pt-3 border-t border-gray-200">
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => testPrintMutation.mutate()}
            disabled={testPrintMutation.isPending || !isConnected}
            data-testid="button-test-print"
          >
            <TestTube className="h-4 w-4 mr-2" />
            {testPrintMutation.isPending ? "Testing..." : "Test Print"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
