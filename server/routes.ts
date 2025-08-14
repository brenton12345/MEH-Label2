import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertFoodItemSchema, insertStaffSchema, insertStorageLocationSchema, insertLabelSchema, insertPrintQueueSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Food Items
  app.get("/api/food-items", async (req, res) => {
    try {
      const { category, search } = req.query;
      
      let items;
      if (search) {
        items = await storage.searchFoodItems(search as string);
      } else if (category) {
        items = await storage.getFoodItemsByCategory(category as string);
      } else {
        items = await storage.getFoodItems();
      }
      
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch food items" });
    }
  });

  app.get("/api/food-items/:id", async (req, res) => {
    try {
      const item = await storage.getFoodItem(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Food item not found" });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch food item" });
    }
  });

  app.post("/api/food-items", async (req, res) => {
    try {
      const validatedData = insertFoodItemSchema.parse(req.body);
      const item = await storage.createFoodItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create food item" });
    }
  });

  app.put("/api/food-items/:id", async (req, res) => {
    try {
      const validatedData = insertFoodItemSchema.partial().parse(req.body);
      const item = await storage.updateFoodItem(req.params.id, validatedData);
      if (!item) {
        return res.status(404).json({ message: "Food item not found" });
      }
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update food item" });
    }
  });

  app.delete("/api/food-items/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteFoodItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Food item not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete food item" });
    }
  });

  // Staff
  app.get("/api/staff", async (req, res) => {
    try {
      const staff = await storage.getStaff();
      res.json(staff);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff" });
    }
  });

  app.post("/api/staff", async (req, res) => {
    try {
      const validatedData = insertStaffSchema.parse(req.body);
      const staff = await storage.createStaffMember(validatedData);
      res.status(201).json(staff);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create staff member" });
    }
  });

  // Storage Locations
  app.get("/api/storage-locations", async (req, res) => {
    try {
      const locations = await storage.getStorageLocations();
      res.json(locations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch storage locations" });
    }
  });

  app.post("/api/storage-locations", async (req, res) => {
    try {
      const validatedData = insertStorageLocationSchema.parse(req.body);
      const location = await storage.createStorageLocation(validatedData);
      res.status(201).json(location);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create storage location" });
    }
  });

  app.put("/api/storage-locations/:id", async (req, res) => {
    try {
      const validatedData = insertStorageLocationSchema.partial().parse(req.body);
      const location = await storage.updateStorageLocation(req.params.id, validatedData);
      if (!location) {
        return res.status(404).json({ message: "Storage location not found" });
      }
      res.json(location);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update storage location" });
    }
  });

  app.delete("/api/storage-locations/:id", async (req, res) => {
    try {
      // Check if location is locked before deletion
      const location = await storage.getStorageLocation(req.params.id);
      if (!location) {
        return res.status(404).json({ message: "Storage location not found" });
      }
      if (location.locked) {
        return res.status(403).json({ message: "Cannot delete locked storage location" });
      }

      const deleted = await storage.deleteStorageLocation(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Storage location not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete storage location" });
    }
  });

  // Labels
  app.get("/api/labels", async (req, res) => {
    try {
      const { recent, limit } = req.query;
      
      let labels;
      if (recent === "true") {
        const limitNum = limit ? parseInt(limit as string) : 10;
        labels = await storage.getRecentLabels(limitNum);
      } else {
        labels = await storage.getLabels();
      }
      
      res.json(labels);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch labels" });
    }
  });

  app.get("/api/labels/:id", async (req, res) => {
    try {
      const label = await storage.getLabel(req.params.id);
      if (!label) {
        return res.status(404).json({ message: "Label not found" });
      }
      res.json(label);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch label" });
    }
  });

  app.post("/api/labels", async (req, res) => {
    try {
      const validatedData = insertLabelSchema.parse(req.body);
      const label = await storage.createLabel(validatedData);
      
      // Add to print queue if quantity > 0
      if (label.quantity > 0) {
        await storage.addToPrintQueue({
          labelId: label.id,
          status: "pending"
        });
      }
      
      res.status(201).json(label);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create label" });
    }
  });

  // Print Queue
  app.get("/api/print-queue", async (req, res) => {
    try {
      const queue = await storage.getPrintQueue();
      res.json(queue);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch print queue" });
    }
  });

  app.post("/api/print-queue", async (req, res) => {
    try {
      const validatedData = insertPrintQueueSchema.parse(req.body);
      const queueItem = await storage.addToPrintQueue(validatedData);
      res.status(201).json(queueItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to add to print queue" });
    }
  });

  app.put("/api/print-queue/:id", async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ message: "Status is required" });
      }
      
      const queueItem = await storage.updatePrintQueueStatus(req.params.id, status);
      if (!queueItem) {
        return res.status(404).json({ message: "Print queue item not found" });
      }
      res.json(queueItem);
    } catch (error) {
      res.status(500).json({ message: "Failed to update print queue item" });
    }
  });

  // Stats
  app.get("/api/stats/daily", async (req, res) => {
    try {
      const date = req.query.date ? new Date(req.query.date as string) : new Date();
      const stats = await storage.getDailyStats(date);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch daily stats" });
    }
  });



  // Test print endpoint
  app.post("/api/printer/test", async (req, res) => {
    try {
      // Simulate test print
      res.json({ message: "Test print sent successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to send test print" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
