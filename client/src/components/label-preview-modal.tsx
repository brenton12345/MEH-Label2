import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X } from "lucide-react";

interface LabelPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  previewData: any;
  onConfirmPrint: () => void;
}

export default function LabelPreviewModal({ 
  isOpen, 
  onClose, 
  previewData, 
  onConfirmPrint 
}: LabelPreviewModalProps) {
  if (!previewData) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Label Preview
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-preview"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-6">
          {/* Label Mockup */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50">
            <Card className="p-4 inline-block bg-white shadow-sm border border-gray-200">
              <div className="text-left space-y-2">
                <h4 className="font-bold text-sm" data-testid="preview-item-name">
                  {previewData.itemName?.toUpperCase()}
                </h4>
                <div className="text-xs space-y-1">
                  <p>
                    <strong>Prep Date:</strong> 
                    <span className="ml-1" data-testid="preview-prep-date">
                      {previewData.prepDate}
                    </span>
                  </p>

                  <p>
                    <strong>Prepared By:</strong> 
                    <span className="ml-1" data-testid="preview-prepared-by">
                      {previewData.preparedBy}
                    </span>
                  </p>
                  <p>
                    <strong>Location:</strong> 
                    <span className="ml-1" data-testid="preview-location">
                      {previewData.location}
                    </span>
                  </p>
                  {previewData.weight && (
                    <p>
                      <strong>Weight:</strong> 
                      <span className="ml-1" data-testid="preview-weight">
                        {previewData.weight}
                      </span>
                    </p>
                  )}
                  {previewData.portions && (
                    <p>
                      <strong>Portions:</strong> 
                      <span className="ml-1" data-testid="preview-portions">
                        {previewData.portions}
                      </span>
                    </p>
                  )}
                  {previewData.notes && (
                    <p>
                      <strong>Notes:</strong> 
                      <span className="ml-1" data-testid="preview-notes">
                        {previewData.notes}
                      </span>
                    </p>
                  )}
                </div>
                <div className="mt-3 pt-2 border-t border-gray-200">
                  <div className="w-16 h-4 bg-gray-800 rounded-sm" data-testid="preview-barcode">
                    {/* BARCODE PLACEHOLDER */}
                  </div>
                </div>
              </div>
            </Card>
          </div>
          
          <div className="mt-6 flex space-x-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-testid="button-cancel-preview"
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-kitchen-blue hover:bg-kitchen-blue-light"
              onClick={onConfirmPrint}
              data-testid="button-confirm-print"
            >
              Print Now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
