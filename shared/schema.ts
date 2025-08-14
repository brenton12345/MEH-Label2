import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const foodItems = pgTable("food_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(), // proteins, produce, prepared, dairy, frozen
  shelfLifeDays: integer("shelf_life_days").notNull(),
  storageTemp: text("storage_temp"), // refrigerated, frozen, room_temp
  allergens: jsonb("allergens").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const staff = pgTable("staff", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull(),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const storageLocations = pgTable("storage_locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // cooler, freezer, dry_storage
  temperature: text("temperature"),
  locked: boolean("locked").default(false), // prevents deletion if true
  active: boolean("active").default(true),
});

export const labels = pgTable("labels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  foodItemId: varchar("food_item_id").references(() => foodItems.id).notNull(),
  foodItemName: text("food_item_name").notNull(), // denormalized for quick access
  prepDate: timestamp("prep_date").notNull(),
  preparedById: varchar("prepared_by_id").references(() => staff.id).notNull(),
  preparedByName: text("prepared_by_name").notNull(), // denormalized
  storageLocationId: varchar("storage_location_id").references(() => storageLocations.id).notNull(),
  storageLocationName: text("storage_location_name").notNull(), // denormalized
  quantity: integer("quantity").notNull().default(1),
  weight: text("weight"), // optional
  portions: integer("portions"), // optional
  notes: text("notes"), // optional - defrosted, use first, check, or custom text
  printed: boolean("printed").default(false),
  barcode: text("barcode"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const printQueue = pgTable("print_queue", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  labelId: varchar("label_id").references(() => labels.id).notNull(),
  status: text("status").notNull().default("pending"), // pending, printing, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
  printedAt: timestamp("printed_at"),
});

// Insert schemas
export const insertFoodItemSchema = createInsertSchema(foodItems).omit({
  id: true,
  createdAt: true,
});

export const insertStaffSchema = createInsertSchema(staff).omit({
  id: true,
  createdAt: true,
});

export const insertStorageLocationSchema = createInsertSchema(storageLocations).omit({
  id: true,
});

export const insertLabelSchema = createInsertSchema(labels).omit({
  id: true,
  createdAt: true,
  barcode: true,
}).extend({
  prepDate: z.string(),
});

export const insertPrintQueueSchema = createInsertSchema(printQueue).omit({
  id: true,
  createdAt: true,
  printedAt: true,
});

// Types
export type FoodItem = typeof foodItems.$inferSelect;
export type InsertFoodItem = z.infer<typeof insertFoodItemSchema>;

export type Staff = typeof staff.$inferSelect;
export type InsertStaff = z.infer<typeof insertStaffSchema>;

export type StorageLocation = typeof storageLocations.$inferSelect;
export type InsertStorageLocation = z.infer<typeof insertStorageLocationSchema>;

export type Label = typeof labels.$inferSelect;
export type InsertLabel = z.infer<typeof insertLabelSchema>;

export type PrintQueue = typeof printQueue.$inferSelect;
export type InsertPrintQueue = z.infer<typeof insertPrintQueueSchema>;
