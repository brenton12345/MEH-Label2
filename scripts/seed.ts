import { db } from '../server/db';
import { foodItems, staff, storageLocations } from '../shared/schema';

async function seedDatabase() {
  console.log('Seeding database...');

  try {
    // Seed food items
    const defaultFoodItems = [
      { name: "Grilled Chicken Breast", category: "proteins", shelfLifeDays: 3, storageTemp: "refrigerated", allergens: [] },
      { name: "Pan-Seared Salmon", category: "proteins", shelfLifeDays: 2, storageTemp: "refrigerated", allergens: [] },
      { name: "Beef Tenderloin", category: "proteins", shelfLifeDays: 4, storageTemp: "refrigerated", allergens: [] },
      { name: "Mixed Greens Salad", category: "produce", shelfLifeDays: 1, storageTemp: "refrigerated", allergens: [] },
      { name: "Roasted Vegetables", category: "produce", shelfLifeDays: 2, storageTemp: "refrigerated", allergens: [] },
      { name: "Caesar Salad Mix", category: "prepared", shelfLifeDays: 1, storageTemp: "refrigerated", allergens: ["dairy"] },
      { name: "Beef Stock", category: "prepared", shelfLifeDays: 3, storageTemp: "refrigerated", allergens: [] },
      { name: "Fresh Mozzarella", category: "dairy", shelfLifeDays: 5, storageTemp: "refrigerated", allergens: ["dairy"] },
    ];

    const foodResult = await db.insert(foodItems).values(defaultFoodItems).returning();
    console.log(`✓ Created ${foodResult.length} food items`);

    // Seed staff
    const defaultStaff = [
      { name: "Chef Mike", role: "Head Chef", active: true },
      { name: "Sarah K.", role: "Sous Chef", active: true },
      { name: "Alex J.", role: "Line Cook", active: true },
      { name: "Maria S.", role: "Prep Cook", active: true },
    ];

    const staffResult = await db.insert(staff).values(defaultStaff).returning();
    console.log(`✓ Created ${staffResult.length} staff members`);

    // Seed storage locations with Market Eatinghouse locked
    const defaultLocations = [
      { name: "Market Eatinghouse", type: "general", temperature: "Various", locked: true, active: true },
      { name: "Walk-in Cooler", type: "cooler", temperature: "38°F", locked: false, active: true },
    ];

    const locationResult = await db.insert(storageLocations).values(defaultLocations).returning();
    console.log(`✓ Created ${locationResult.length} storage locations`);
    
    console.log('✓ Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();