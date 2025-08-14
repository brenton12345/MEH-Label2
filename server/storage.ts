import { type FoodItem, type InsertFoodItem, type Staff, type InsertStaff, type StorageLocation, type InsertStorageLocation, type Label, type InsertLabel, type PrintQueue, type InsertPrintQueue } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Food Items
  getFoodItems(): Promise<FoodItem[]>;
  getFoodItem(id: string): Promise<FoodItem | undefined>;
  getFoodItemsByCategory(category: string): Promise<FoodItem[]>;
  searchFoodItems(query: string): Promise<FoodItem[]>;
  createFoodItem(item: InsertFoodItem): Promise<FoodItem>;
  updateFoodItem(id: string, item: Partial<InsertFoodItem>): Promise<FoodItem | undefined>;
  deleteFoodItem(id: string): Promise<boolean>;

  // Staff
  getStaff(): Promise<Staff[]>;
  getStaffMember(id: string): Promise<Staff | undefined>;
  createStaffMember(staff: InsertStaff): Promise<Staff>;
  updateStaffMember(id: string, staff: Partial<InsertStaff>): Promise<Staff | undefined>;

  // Storage Locations
  getStorageLocations(): Promise<StorageLocation[]>;
  getStorageLocation(id: string): Promise<StorageLocation | undefined>;
  createStorageLocation(location: InsertStorageLocation): Promise<StorageLocation>;
  updateStorageLocation(id: string, location: Partial<InsertStorageLocation>): Promise<StorageLocation | undefined>;

  // Labels
  getLabels(): Promise<Label[]>;
  getRecentLabels(limit?: number): Promise<Label[]>;
  getLabel(id: string): Promise<Label | undefined>;
  createLabel(label: InsertLabel): Promise<Label>;
  updateLabel(id: string, label: Partial<InsertLabel>): Promise<Label | undefined>;
  deleteLabel(id: string): Promise<boolean>;
  getLabelsByDateRange(startDate: Date, endDate: Date): Promise<Label[]>;

  // Print Queue
  getPrintQueue(): Promise<PrintQueue[]>;
  addToPrintQueue(item: InsertPrintQueue): Promise<PrintQueue>;
  updatePrintQueueStatus(id: string, status: string): Promise<PrintQueue | undefined>;

  // Stats
  getDailyStats(date: Date): Promise<{
    labelsToday: number;
    itemsToday: number;
    activeStaff: number;
  }>;

  // Safety Alerts
  getExpiringItems(hours: number): Promise<Label[]>;
}

export class MemStorage implements IStorage {
  private foodItems: Map<string, FoodItem> = new Map();
  private staff: Map<string, Staff> = new Map();
  private storageLocations: Map<string, StorageLocation> = new Map();
  private labels: Map<string, Label> = new Map();
  private printQueue: Map<string, PrintQueue> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed food items
    const defaultFoodItems: InsertFoodItem[] = [
      { name: "Grilled Chicken Breast", category: "proteins", shelfLifeDays: 3, storageTemp: "refrigerated", allergens: [] },
      { name: "Pan-Seared Salmon", category: "proteins", shelfLifeDays: 2, storageTemp: "refrigerated", allergens: [] },
      { name: "Beef Tenderloin", category: "proteins", shelfLifeDays: 4, storageTemp: "refrigerated", allergens: [] },
      { name: "Mixed Greens Salad", category: "produce", shelfLifeDays: 1, storageTemp: "refrigerated", allergens: [] },
      { name: "Roasted Vegetables", category: "produce", shelfLifeDays: 2, storageTemp: "refrigerated", allergens: [] },
      { name: "Caesar Salad Mix", category: "prepared", shelfLifeDays: 1, storageTemp: "refrigerated", allergens: ["dairy"] },
      { name: "Beef Stock", category: "prepared", shelfLifeDays: 3, storageTemp: "refrigerated", allergens: [] },
      { name: "Fresh Mozzarella", category: "dairy", shelfLifeDays: 5, storageTemp: "refrigerated", allergens: ["dairy"] },
    ];

    defaultFoodItems.forEach(item => {
      const id = randomUUID();
      this.foodItems.set(id, { ...item, id, createdAt: new Date() });
    });

    // Seed staff
    const defaultStaff: InsertStaff[] = [
      { name: "Chef Mike", role: "Head Chef", active: true },
      { name: "Sarah K.", role: "Sous Chef", active: true },
      { name: "Alex J.", role: "Line Cook", active: true },
      { name: "Maria S.", role: "Prep Cook", active: true },
    ];

    defaultStaff.forEach(member => {
      const id = randomUUID();
      this.staff.set(id, { ...member, id, createdAt: new Date() });
    });

    // Seed storage locations
    const defaultLocations: InsertStorageLocation[] = [
      { name: "Walk-in Cooler", type: "cooler", temperature: "38°F", active: true },
      { name: "Reach-in Freezer", type: "freezer", temperature: "0°F", active: true },
      { name: "Prep Cooler", type: "cooler", temperature: "38°F", active: true },
      { name: "Dry Storage", type: "dry_storage", temperature: "Room Temp", active: true },
    ];

    defaultLocations.forEach(location => {
      const id = randomUUID();
      this.storageLocations.set(id, { ...location, id });
    });
  }

  // Food Items
  async getFoodItems(): Promise<FoodItem[]> {
    return Array.from(this.foodItems.values());
  }

  async getFoodItem(id: string): Promise<FoodItem | undefined> {
    return this.foodItems.get(id);
  }

  async getFoodItemsByCategory(category: string): Promise<FoodItem[]> {
    return Array.from(this.foodItems.values()).filter(item => item.category === category);
  }

  async searchFoodItems(query: string): Promise<FoodItem[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.foodItems.values()).filter(item => 
      item.name.toLowerCase().includes(lowerQuery) || 
      item.category.toLowerCase().includes(lowerQuery)
    );
  }

  async createFoodItem(item: InsertFoodItem): Promise<FoodItem> {
    const id = randomUUID();
    const newItem: FoodItem = { ...item, id, createdAt: new Date() };
    this.foodItems.set(id, newItem);
    return newItem;
  }

  async updateFoodItem(id: string, item: Partial<InsertFoodItem>): Promise<FoodItem | undefined> {
    const existing = this.foodItems.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...item };
    this.foodItems.set(id, updated);
    return updated;
  }

  async deleteFoodItem(id: string): Promise<boolean> {
    return this.foodItems.delete(id);
  }

  // Staff
  async getStaff(): Promise<Staff[]> {
    return Array.from(this.staff.values()).filter(member => member.active);
  }

  async getStaffMember(id: string): Promise<Staff | undefined> {
    return this.staff.get(id);
  }

  async createStaffMember(staff: InsertStaff): Promise<Staff> {
    const id = randomUUID();
    const newStaff: Staff = { ...staff, id, createdAt: new Date() };
    this.staff.set(id, newStaff);
    return newStaff;
  }

  async updateStaffMember(id: string, staff: Partial<InsertStaff>): Promise<Staff | undefined> {
    const existing = this.staff.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...staff };
    this.staff.set(id, updated);
    return updated;
  }

  // Storage Locations
  async getStorageLocations(): Promise<StorageLocation[]> {
    return Array.from(this.storageLocations.values()).filter(location => location.active);
  }

  async getStorageLocation(id: string): Promise<StorageLocation | undefined> {
    return this.storageLocations.get(id);
  }

  async createStorageLocation(location: InsertStorageLocation): Promise<StorageLocation> {
    const id = randomUUID();
    const newLocation: StorageLocation = { ...location, id };
    this.storageLocations.set(id, newLocation);
    return newLocation;
  }

  async updateStorageLocation(id: string, location: Partial<InsertStorageLocation>): Promise<StorageLocation | undefined> {
    const existing = this.storageLocations.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...location };
    this.storageLocations.set(id, updated);
    return updated;
  }

  // Labels
  async getLabels(): Promise<Label[]> {
    return Array.from(this.labels.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async getRecentLabels(limit: number = 10): Promise<Label[]> {
    const allLabels = await this.getLabels();
    return allLabels.slice(0, limit);
  }

  async getLabel(id: string): Promise<Label | undefined> {
    return this.labels.get(id);
  }

  async createLabel(labelData: InsertLabel): Promise<Label> {
    const id = randomUUID();
    const barcode = `KB${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    
    // Calculate use by date if not provided
    let useByDate: Date;
    if (labelData.useByDate) {
      useByDate = new Date(labelData.useByDate);
    } else {
      const foodItem = this.foodItems.get(labelData.foodItemId);
      if (!foodItem) throw new Error("Food item not found");
      
      const prepDate = new Date(labelData.prepDate);
      useByDate = new Date(prepDate.getTime() + (foodItem.shelfLifeDays * 24 * 60 * 60 * 1000));
    }

    const label: Label = {
      ...labelData,
      id,
      prepDate: new Date(labelData.prepDate),
      useByDate,
      barcode,
      createdAt: new Date(),
    };
    
    this.labels.set(id, label);
    return label;
  }

  async updateLabel(id: string, label: Partial<InsertLabel>): Promise<Label | undefined> {
    const existing = this.labels.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...label };
    this.labels.set(id, updated);
    return updated;
  }

  async deleteLabel(id: string): Promise<boolean> {
    return this.labels.delete(id);
  }

  async getLabelsByDateRange(startDate: Date, endDate: Date): Promise<Label[]> {
    return Array.from(this.labels.values()).filter(label => {
      const labelDate = new Date(label.createdAt!);
      return labelDate >= startDate && labelDate <= endDate;
    });
  }

  // Print Queue
  async getPrintQueue(): Promise<PrintQueue[]> {
    return Array.from(this.printQueue.values()).sort((a, b) => 
      new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime()
    );
  }

  async addToPrintQueue(item: InsertPrintQueue): Promise<PrintQueue> {
    const id = randomUUID();
    const queueItem: PrintQueue = { ...item, id, createdAt: new Date() };
    this.printQueue.set(id, queueItem);
    return queueItem;
  }

  async updatePrintQueueStatus(id: string, status: string): Promise<PrintQueue | undefined> {
    const existing = this.printQueue.get(id);
    if (!existing) return undefined;
    
    const updated = { 
      ...existing, 
      status,
      ...(status === "completed" && { printedAt: new Date() })
    };
    this.printQueue.set(id, updated);
    return updated;
  }

  // Stats
  async getDailyStats(date: Date): Promise<{ labelsToday: number; itemsToday: number; activeStaff: number; }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const todaysLabels = await this.getLabelsByDateRange(startOfDay, endOfDay);
    const labelsToday = todaysLabels.reduce((sum, label) => sum + label.quantity, 0);
    const itemsToday = todaysLabels.length;
    const activeStaff = Array.from(this.staff.values()).filter(member => member.active).length;

    return { labelsToday, itemsToday, activeStaff };
  }

  // Safety Alerts
  async getExpiringItems(hours: number): Promise<Label[]> {
    const now = new Date();
    const cutoffTime = new Date(now.getTime() + (hours * 60 * 60 * 1000));
    
    return Array.from(this.labels.values()).filter(label => {
      const useByDate = new Date(label.useByDate);
      return useByDate <= cutoffTime && useByDate > now;
    }).sort((a, b) => new Date(a.useByDate).getTime() - new Date(b.useByDate).getTime());
  }
}

export const storage = new MemStorage();
