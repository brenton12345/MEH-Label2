import { type FoodItem, type InsertFoodItem, type Staff, type InsertStaff, type StorageLocation, type InsertStorageLocation, type Label, type InsertLabel, type PrintQueue, type InsertPrintQueue } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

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
  deleteStorageLocation(id: string): Promise<boolean>;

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


}

export class DatabaseStorage implements IStorage {
  async getFoodItems(): Promise<FoodItem[]> {
    return await db.query.foodItems.findMany();
  }

  async getFoodItem(id: string): Promise<FoodItem | undefined> {
    return await db.query.foodItems.findFirst({
      where: (foodItems, { eq }) => eq(foodItems.id, id)
    });
  }

  async getFoodItemsByCategory(category: string): Promise<FoodItem[]> {
    return await db.query.foodItems.findMany({
      where: (foodItems, { eq }) => eq(foodItems.category, category)
    });
  }

  async searchFoodItems(query: string): Promise<FoodItem[]> {
    return await db.query.foodItems.findMany({
      where: (foodItems, { or, ilike }) => or(
        ilike(foodItems.name, `%${query}%`),
        ilike(foodItems.category, `%${query}%`)
      )
    });
  }

  async createFoodItem(item: InsertFoodItem): Promise<FoodItem> {
    const [created] = await db.insert(db.schema.foodItems).values(item).returning();
    return created;
  }

  async updateFoodItem(id: string, item: Partial<InsertFoodItem>): Promise<FoodItem | undefined> {
    const [updated] = await db.update(db.schema.foodItems)
      .set(item)
      .where(eq(db.schema.foodItems.id, id))
      .returning();
    return updated;
  }

  async deleteFoodItem(id: string): Promise<boolean> {
    const result = await db.delete(db.schema.foodItems)
      .where(eq(db.schema.foodItems.id, id));
    return result.rowCount > 0;
  }

  async getStaff(): Promise<Staff[]> {
    return await db.query.staff.findMany({
      where: (staff, { eq }) => eq(staff.active, true)
    });
  }

  async getStaffMember(id: string): Promise<Staff | undefined> {
    return await db.query.staff.findFirst({
      where: (staff, { eq }) => eq(staff.id, id)
    });
  }

  async createStaffMember(staff: InsertStaff): Promise<Staff> {
    const [created] = await db.insert(db.schema.staff).values(staff).returning();
    return created;
  }

  async updateStaffMember(id: string, staff: Partial<InsertStaff>): Promise<Staff | undefined> {
    const [updated] = await db.update(db.schema.staff)
      .set(staff)
      .where(eq(db.schema.staff.id, id))
      .returning();
    return updated;
  }

  async getStorageLocations(): Promise<StorageLocation[]> {
    return await db.query.storageLocations.findMany({
      where: (locations, { eq }) => eq(locations.active, true)
    });
  }

  async getStorageLocation(id: string): Promise<StorageLocation | undefined> {
    return await db.query.storageLocations.findFirst({
      where: (locations, { eq }) => eq(locations.id, id)
    });
  }

  async createStorageLocation(location: InsertStorageLocation): Promise<StorageLocation> {
    const [created] = await db.insert(db.schema.storageLocations).values(location).returning();
    return created;
  }

  async updateStorageLocation(id: string, location: Partial<InsertStorageLocation>): Promise<StorageLocation | undefined> {
    const [updated] = await db.update(db.schema.storageLocations)
      .set(location)
      .where(eq(db.schema.storageLocations.id, id))
      .returning();
    return updated;
  }

  async deleteStorageLocation(id: string): Promise<boolean> {
    const result = await db.delete(db.schema.storageLocations)
      .where(eq(db.schema.storageLocations.id, id));
    return result.rowCount > 0;
  }

  async getLabels(): Promise<Label[]> {
    return await db.query.labels.findMany({
      orderBy: (labels, { desc }) => [desc(labels.createdAt)]
    });
  }

  async getRecentLabels(limit: number = 10): Promise<Label[]> {
    return await db.query.labels.findMany({
      orderBy: (labels, { desc }) => [desc(labels.createdAt)],
      limit
    });
  }

  async getLabel(id: string): Promise<Label | undefined> {
    return await db.query.labels.findFirst({
      where: (labels, { eq }) => eq(labels.id, id)
    });
  }

  async createLabel(labelData: InsertLabel): Promise<Label> {
    const barcode = `KB${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    
    const [created] = await db.insert(db.schema.labels).values({
      ...labelData,
      barcode,
      prepDate: new Date(labelData.prepDate),
    }).returning();
    
    return created;
  }

  async updateLabel(id: string, label: Partial<InsertLabel>): Promise<Label | undefined> {
    const [updated] = await db.update(db.schema.labels)
      .set(label)
      .where(eq(db.schema.labels.id, id))
      .returning();
    return updated;
  }

  async deleteLabel(id: string): Promise<boolean> {
    const result = await db.delete(db.schema.labels)
      .where(eq(db.schema.labels.id, id));
    return result.rowCount > 0;
  }

  async getLabelsByDateRange(startDate: Date, endDate: Date): Promise<Label[]> {
    return await db.query.labels.findMany({
      where: (labels, { and, gte, lte }) => and(
        gte(labels.createdAt, startDate),
        lte(labels.createdAt, endDate)
      )
    });
  }

  async getPrintQueue(): Promise<PrintQueue[]> {
    return await db.query.printQueue.findMany({
      orderBy: (queue, { asc }) => [asc(queue.createdAt)]
    });
  }

  async addToPrintQueue(item: InsertPrintQueue): Promise<PrintQueue> {
    const [created] = await db.insert(db.schema.printQueue).values(item).returning();
    return created;
  }

  async updatePrintQueueStatus(id: string, status: string): Promise<PrintQueue | undefined> {
    const updateData: any = { status };
    if (status === "completed") {
      updateData.printedAt = new Date();
    }
    
    const [updated] = await db.update(db.schema.printQueue)
      .set(updateData)
      .where(eq(db.schema.printQueue.id, id))
      .returning();
    return updated;
  }

  async getDailyStats(date: Date): Promise<{ labelsToday: number; itemsToday: number; activeStaff: number; }> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const todaysLabels = await this.getLabelsByDateRange(startOfDay, endOfDay);
    const labelsToday = todaysLabels.reduce((sum, label) => sum + label.quantity, 0);
    const itemsToday = todaysLabels.length;
    const activeStaff = (await this.getStaff()).length;

    return { labelsToday, itemsToday, activeStaff };
  }
}

export const storage = new DatabaseStorage();
