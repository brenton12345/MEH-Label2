import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Tag, Search, Minus, Plus, Eye, Printer } from "lucide-react";
import type { FoodItem, Staff, StorageLocation } from "@shared/schema";
import LabelPreviewModal from "./label-preview-modal";

const labelFormSchema = z.object({
  foodItemId: z.string().min(1, "Please select a food item"),
  prepDate: z.string().min(1, "Preparation date is required"),
  preparedById: z.string().min(1, "Please select who prepared this item"),
  storageLocationId: z.string().min(1, "Please select storage location"),
  quantity: z.number().min(1, "Quantity must be at least 1").max(50, "Maximum 50 labels at once"),
  weight: z.string().optional(),
  portions: z.number().optional(),
  notes: z.string().optional(),
});

type LabelFormData = z.infer<typeof labelFormSchema>;

export default function LabelCreationForm() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<LabelFormData>({
    resolver: zodResolver(labelFormSchema),
    defaultValues: {
      prepDate: new Date().toISOString().split('T')[0],
      quantity: 1,
    },
  });

  // Fetch food items
  const { data: foodItems = [] } = useQuery<FoodItem[]>({
    queryKey: ["/api/food-items", selectedCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory) params.append("category", selectedCategory);
      if (searchQuery) params.append("search", searchQuery);
      
      const response = await fetch(`/api/food-items?${params}`);
      if (!response.ok) throw new Error("Failed to fetch food items");
      return response.json();
    },
  });

  // Fetch staff
  const { data: staff = [] } = useQuery<Staff[]>({
    queryKey: ["/api/staff"],
  });

  // Fetch storage locations
  const { data: storageLocations = [] } = useQuery<StorageLocation[]>({
    queryKey: ["/api/storage-locations"],
  });

  // Create label mutation
  const createLabelMutation = useMutation({
    mutationFn: async (data: LabelFormData) => {
      const selectedFoodItem = foodItems.find(item => item.id === data.foodItemId);
      const selectedStaff = staff.find(member => member.id === data.preparedById);
      const selectedLocation = storageLocations.find(loc => loc.id === data.storageLocationId);

      const prepDateTime = new Date(`${data.prepDate}T12:00:00`); // Default to noon

      const labelData = {
        foodItemId: data.foodItemId,
        foodItemName: selectedFoodItem?.name || "",
        prepDate: prepDateTime.toISOString(),
        preparedById: data.preparedById,
        preparedByName: selectedStaff?.name || "",
        storageLocationId: data.storageLocationId,
        storageLocationName: selectedLocation?.name || "",
        quantity: data.quantity,
        weight: data.weight || undefined,
        portions: data.portions || undefined,
        notes: data.notes || undefined,
      };

      const response = await apiRequest("POST", "/api/labels", labelData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Label created successfully",
        description: "Label has been added to the print queue",
      });
      form.reset({
        prepDate: new Date().toISOString().split('T')[0],
        quantity: 1,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/labels"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error creating label",
        description: error.message || "Failed to create label",
        variant: "destructive",
      });
    },
  });

  const categories = [
    { id: "proteins", label: "Proteins" },
    { id: "produce", label: "Produce" },
    { id: "prepared", label: "Prepared Foods" },
    { id: "dairy", label: "Dairy" },
    { id: "frozen", label: "Frozen" },
  ];

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category === selectedCategory ? "" : category);
  };

  const handlePreview = () => {
    const formData = form.getValues();
    const selectedFoodItem = foodItems.find(item => item.id === formData.foodItemId);
    const selectedStaff = staff.find(member => member.id === formData.preparedById);
    const selectedLocation = storageLocations.find(loc => loc.id === formData.storageLocationId);

    if (!selectedFoodItem || !selectedStaff || !selectedLocation) {
      toast({
        title: "Incomplete form",
        description: "Please fill in all required fields before previewing",
        variant: "destructive",
      });
      return;
    }

    const prepDateTime = new Date(`${formData.prepDate}T12:00:00`);

    setPreviewData({
      itemName: selectedFoodItem.name,
      prepDate: prepDateTime.toLocaleDateString(),
      preparedBy: selectedStaff.name,
      location: selectedLocation.name,
      quantity: formData.quantity,
      weight: formData.weight,
      portions: formData.portions,
      notes: formData.notes,
    });
    setShowPreview(true);
  };

  const handlePrint = () => {
    form.handleSubmit((data) => {
      createLabelMutation.mutate(data);
      setShowPreview(false);
    })();
  };

  const incrementQuantity = () => {
    const current = form.getValues("quantity");
    if (current < 50) {
      form.setValue("quantity", current + 1);
    }
  };

  const decrementQuantity = () => {
    const current = form.getValues("quantity");
    if (current > 1) {
      form.setValue("quantity", current - 1);
    }
  };

  return (
    <>
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="flex items-center">
            <Tag className="text-kitchen-blue mr-3" />
            Create New Label
          </CardTitle>
          <CardDescription>
            Generate HACCP compliant food safety labels
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6 space-y-6">
          <Form {...form}>
            <form className="space-y-6">
              {/* Food Item Selection */}
              <div className="space-y-3">
                <Label htmlFor="food-search">Food Item</Label>
                <div className="relative">
                  <Input
                    id="food-search"
                    placeholder="Search or select food item..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="input-food-search"
                  />
                  <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                </div>
                
                {/* Category Buttons */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Badge
                      key={category.id}
                      variant={selectedCategory === category.id ? "default" : "secondary"}
                      className="cursor-pointer"
                      onClick={() => handleCategorySelect(category.id)}
                      data-testid={`badge-category-${category.id}`}
                    >
                      {category.label}
                    </Badge>
                  ))}
                </div>

                {/* Food Item Selection */}
                <FormField
                  control={form.control}
                  name="foodItemId"
                  render={({ field }) => (
                    <FormItem>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-food-item">
                            <SelectValue placeholder="Select a food item" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {foodItems.map((item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name} ({item.shelfLifeDays} days)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Date Selection */}
              <FormField
                control={form.control}
                name="prepDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preparation Date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        data-testid="input-prep-date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Staff and Location Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="preparedById"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Prepared By</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-prepared-by">
                            <SelectValue placeholder="Select staff member" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {staff.map((member) => (
                            <SelectItem key={member.id} value={member.id}>
                              {member.name} - {member.role}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="storageLocationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Storage Location</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-storage-location">
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {storageLocations.map((location) => (
                            <SelectItem key={location.id} value={location.id}>
                              {location.name} ({location.temperature})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {/* Optional Fields */}
              <div className="space-y-4">
                <h3 className="font-medium text-gray-900">Optional Fields</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., 2.5 lbs"
                            {...field}
                            data-testid="input-weight"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="portions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Number of Portions</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            placeholder="e.g., 8"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            data-testid="input-portions"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-notes">
                            <SelectValue placeholder="Select note or enter custom text" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="defrosted">Defrosted</SelectItem>
                          <SelectItem value="use first">Use First</SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="custom">Custom (enter below)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {form.watch("notes") === "custom" && (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Enter custom note"
                        onChange={(e) => form.setValue("notes", e.target.value)}
                        data-testid="input-custom-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              </div>
              
              {/* Quantity and Actions */}
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pt-4 border-t border-gray-200">
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Labels</FormLabel>
                      <div className="flex items-center space-x-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={decrementQuantity}
                          data-testid="button-decrement-quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            max="50"
                            className="w-16 text-center"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            data-testid="input-quantity"
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={incrementQuantity}
                          data-testid="button-increment-quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePreview}
                    data-testid="button-preview-label"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </Button>
                  <Button
                    type="submit"
                    disabled={createLabelMutation.isPending}
                    onClick={form.handleSubmit((data) => createLabelMutation.mutate(data))}
                    data-testid="button-print-labels"
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    {createLabelMutation.isPending ? "Printing..." : "Print Labels"}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <LabelPreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        previewData={previewData}
        onConfirmPrint={handlePrint}
      />
    </>
  );
}
