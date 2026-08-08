import {
  mysqlTable,
  int,
  varchar,
  mysqlEnum,
  timestamp,
  json,
  unique,
} from "drizzle-orm/mysql-core";

export const petTypeEnum = ["dog", "cat"] as const;
export const ageGroupEnum = ["puppy_kitten", "adult", "senior"] as const;
export const sizeEnum = ["small", "medium", "large"] as const;
export const activityLevelEnum = ["low", "medium", "high"] as const;
export const categoryEnum = [
  "dog_food",
  "cat_food",
  "toys",
  "grooming",
  "beds",
] as const;

export const activityActionEnum = [
  "product_created",
  "product_updated",
  "product_deleted",
  "match_calculated",
  "pet_profile_submitted",
] as const;
/**
 * Products Tables
 */
export const products = mysqlTable("products", {
  id: int("id").primaryKey().autoincrement(),
  shopifyProductId: varchar("shopify_product_id", { length: 64 })
    .notNull()
    .unique(),
  category: mysqlEnum("category", categoryEnum).notNull(),
  petType: mysqlEnum("pet_type", petTypeEnum).notNull(),
  ageGroup: mysqlEnum("age_group", ageGroupEnum).notNull(),
  size: mysqlEnum("size", sizeEnum).notNull(),
  activityLevel: mysqlEnum("activity_level", activityLevelEnum).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
/**
 * Pet Profile Table
 */
export const petProfiles = mysqlTable("pet_profiles", {
  id: int("id").primaryKey().autoincrement(),
  shopifyCustomerId: varchar("shopify_customer_id", { length: 64 }),
  petName: varchar("pet_name", { length: 64 }),
  petType: mysqlEnum("pet_type", petTypeEnum).notNull(),
  ageGroup: mysqlEnum("age_group", ageGroupEnum).notNull(),
  size: mysqlEnum("size", sizeEnum).notNull(),
  activityLevel: mysqlEnum("activity_level", activityLevelEnum).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
/**
 * Match Score Table
 */
export const matchScores = mysqlTable(
  "match_scores",
  {
    id: int("id").primaryKey().autoincrement(),
    petProfileId: int("pet_profile_id")
      .notNull()
      .references(() => petProfiles.id),
    productId: int("product_id")
      .notNull()
      .references(() => products.id),
    score: int("score").notNull(),
    calculatedAt: timestamp("calculated_at").defaultNow().notNull(),
  },
  (table) => ({
    petProductUnique: unique().on(table.petProfileId, table.productId),
  }),
);
/**
 * Activity Log Table
 */
export const activityLog = mysqlTable("activity_log", {
  id: int("id").primaryKey().autoincrement(),
  actionType: mysqlEnum("action_type", activityActionEnum).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/**
 * Notes:
 *
 * 1. Products prices and discount columns and Cart table will handle by shopify
 * 2. Activity Log reference other records loosely through its metadata JSON field rather
 * than a strict foreign key
 *
 */
