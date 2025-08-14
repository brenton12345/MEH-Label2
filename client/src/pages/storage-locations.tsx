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
import { MapPin, Plus, Edit, Trash2, Lock } from "lucide-react";
import type { StorageLocation } from "@shared/schema";

const storageLocationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.string().min(1, "Type is required"),
  temperature: z.string().optional(),
});

type StorageLocationFormData = z.infer<typeof storageLocationSchema>;

export default function StorageLocations() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<StorageLocation | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<StorageLocationFormData>({
    resolver: zodResolver(storageLocationSchema),
    defaultValues: {},
  });

  // Fetch storage locations
  const { data: storageLocations = [], isLoading } = useQuery<StorageLocation[]>({
    queryKey: ["/api/storage-locations"],
    queryFn: async () => {
      const response = await fetch("/api/storage-locations");
      if (!response.ok) throw new Error("Failed to fetch storage locations");
      return response.json();
    },
  });

  // Create/Update location mutation
  const saveLocationMutation = useMutation({
    mutationFn: async (data: StorageLocationFormData) => {
      const url = editingLocation ? `/api/storage-locations/${editingLocation.id}` : "/api/storage-locations";
      const method = editingLocation ? "PUT" : "POST";
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: editingLocation ? "Location updated" : "Location created",
        description: "Storage location has been saved successfully",
      });
      setIsDialogOpen(false);
      setEditingLocation(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/storage-locations"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error saving location",
        description: error.message || "Failed to save storage location",
        variant: "destructive",
      });
    },
  });

  // Delete location mutation
  const deleteLocationMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/storage-locations/${id}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Location deleted",
        description: "Storage location has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/storage-locations"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting location",
        description: error.message || "Cannot delete this location",
        variant: "destructive",
      });
    },
  });

  const locationTypes = [
    "general",
    "cooler",
    "freezer",
    "dry_storage",
  ];

  const openCreateDialog = () => {
    setEditingLocation(null);
    form.reset();
    setIsDialogOpen(true);
  };

  const openEditDialog = (location: StorageLocation) => {
    setEditingLocation(location);
    form.reset({
      name: location.name,
      type: location.type,
      temperature: location.temperature || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (data: StorageLocationFormData) => {
    saveLocationMutation.mutate(data);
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
                  <MapPin className="text-kitchen-blue mr-3" />
                  Storage Locations
                </CardTitle>
                <CardDescription>
                  Manage kitchen storage locations for food labeling
                </CardDescription>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateDialog} data-testid="button-add-location">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Location
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>
                      {editingLocation ? "Edit Location" : "Add New Location"}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Walk-in Cooler" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location Type</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {locationTypes.map((type) => (
                                  <SelectItem key={type} value={type}>
                                    {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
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
                        name="temperature"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Temperature (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 38°F" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={saveLocationMutation.isPending}>
                          {saveLocationMutation.isPending ? "Saving..." : "Save"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          
          <CardContent>
            {/* Storage Locations List */}
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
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
            ) : storageLocations.length === 0 ? (
              <div className="text-center py-12">
                <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">No storage locations found</p>
                <p className="text-sm text-gray-400">Start by adding your first storage location</p>
              </div>
            ) : (
              <div className="space-y-3">
                {storageLocations.map((location) => (
                  <div key={location.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-gray-900 flex items-center gap-2" data-testid={`location-name-${location.id}`}>
                            {location.name}
                            {location.locked && (
                              <Lock className="h-4 w-4 text-yellow-500" title="Locked location - cannot be deleted" />
                            )}
                          </h3>
                          <Badge variant="secondary" data-testid={`location-type-${location.id}`}>
                            {location.type.replace('_', ' ')}
                          </Badge>
                        </div>
                        {location.temperature && (
                          <div className="text-sm text-gray-600" data-testid={`location-temperature-${location.id}`}>
                            Temperature: {location.temperature}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(location)}
                          data-testid={`button-edit-${location.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteLocationMutation.mutate(location.id)}
                          disabled={deleteLocationMutation.isPending || location.locked}
                          data-testid={`button-delete-${location.id}`}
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