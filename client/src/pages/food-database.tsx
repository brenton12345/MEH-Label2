import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import NavigationHeader from "@/components/navigation-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Database, Plus, Search, Edit, Trash2 } from "lucide-react";
import type { FoodItem } from "@shared/schema";

const foodItemSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  shelfLifeDays: z.number().min(1, "Shelf life must be at least 1 day").max(30, "Maximum 30 days"),
  storageTemp: z.string().min(1, "Storage temperature is required"),
  allergens: z.array(z.string()).default([]),
});

type FoodItemFormData = z.infer<typeof foodItemSchema>;

export default function FoodDatabase() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FoodItemFormData>({
    resolver: zodResolver(foodItemSchema),
    defaultValues: {
      allergens: [],
    },
  });

  // Fetch food items
  const { data: foodItems = [], isLoading } = useQuery<FoodItem[]>({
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

  // Create/Update food item mutation
  const saveItemMutation = useMutation({
    mutationFn: async (data: FoodItemFormData) => {
      const url = editingItem ? `/api/food-items/${editingItem.id}` : "/api/food-items";
      const method = editingItem ? "PUT" : "POST";
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: editingItem ? "Item updated" : "Item created",
        description: "Food item has been saved successfully",
      });
      setIsDialogOpen(false);
      setEditingItem(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/food-items"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error saving item",
        description: error.message || "Failed to save food item",
        variant: "destructive",
      });
    },
  });

  // Delete food item mutation
  const deleteItemMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/food-items/${id}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Item deleted",
        description: "Food item has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/food-items"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting item",
        description: error.message || "Failed to delete food item",
        variant: "destructive",
      });
    },
  });

  const categories = [
    "proteins",
    "produce", 
    "prepared",
    "dairy",
    "frozen",
  ];

  const storageTemps = [
    "refrigerated",
    "frozen", 
    "room_temp",
  ];

  const commonAllergens = [
    "dairy",
    "eggs",
    "nuts",
    "gluten",
    "shellfish",
    "soy",
  ];

  const openCreateDialog = () => {
    setEditingItem(null);
    form.reset();
    setIsDialogOpen(true);
  };

  const openEditDialog = (item: FoodItem) => {
    setEditingItem(item);
    form.reset({
      name: item.name,
      category: item.category,
      shelfLifeDays: item.shelfLifeDays,
      storageTemp: item.storageTemp || "",
      allergens: item.allergens || [],
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (data: FoodItemFormData) => {
    saveItemMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-kitchen-gray">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="flex items-center">
                  <Database className="text-kitchen-blue mr-3" />
                  Food Database
                </CardTitle>
                <CardDescription>
                  Manage food items and their shelf-life settings
                </CardDescription>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateDialog} data-testid="button-add-food-item">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Food Item
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit Food Item" : "Add New Food Item"}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Item Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Grilled Chicken Breast" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {categories.map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category.charAt(0).toUpperCase() + category.slice(1)}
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
                        name="shelfLifeDays"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Shelf Life (Days)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min="1" 
                                max="30"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="storageTemp"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Storage Temperature</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select storage temperature" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {storageTemps.map((temp) => (
                                  <SelectItem key={temp} value={temp}>
                                    {temp.charAt(0).toUpperCase() + temp.slice(1).replace('_', ' ')}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={saveItemMutation.isPending}>
                          {saveItemMutation.isPending ? "Saving..." : "Save"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Search and Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search food items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-food-items"
                />
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Food Items List */}
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                      </div>
                      <div className="space-x-2">
                        <div className="h-8 w-16 bg-gray-200 rounded"></div>
                        <div className="h-8 w-16 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : foodItems.length === 0 ? (
              <div className="text-center py-12">
                <Database className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">No food items found</p>
                <p className="text-sm text-gray-400">Start by adding your first food item</p>
              </div>
            ) : (
              <div className="space-y-3">
                {foodItems.map((item) => (
                  <div key={item.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-gray-900" data-testid={`food-item-name-${item.id}`}>
                            {item.name}
                          </h3>
                          <Badge variant="secondary" data-testid={`food-item-category-${item.id}`}>
                            {item.category}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-600">
                          <span data-testid={`food-item-shelf-life-${item.id}`}>
                            {item.shelfLifeDays} day{item.shelfLifeDays !== 1 ? 's' : ''} shelf life
                          </span>
                          {item.storageTemp && (
                            <>
                              {" • "}
                              <span data-testid={`food-item-storage-${item.id}`}>
                                {item.storageTemp.replace('_', ' ')}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(item)}
                          data-testid={`button-edit-${item.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteItemMutation.mutate(item.id)}
                          disabled={deleteItemMutation.isPending}
                          data-testid={`button-delete-${item.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
