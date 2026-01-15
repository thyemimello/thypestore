import { pgTable, text, varchar, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Products table
export const products = pgTable("products", {
  id: varchar("id", { length: 50 }).primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: real("price").notNull(),
  originalPrice: real("original_price"),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  sizes: text("sizes").array().notNull(),
  colors: text("colors").array().notNull(),
  images: text("images").array().notNull(),
  inStock: boolean("in_stock").default(true),
  isNew: boolean("is_new").default(false),
  isSale: boolean("is_sale").default(false),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

// Categories
export const categories = pgTable("categories", {
  id: varchar("id", { length: 50 }).primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  image: text("image"),
  description: text("description"),
});

export type Category = typeof categories.$inferSelect;

// Cart Items
export interface CartItem {
  productId: string;
  quantity: number;
  size: string;
  color: string;
}

export interface CartState {
  items: CartItem[];
  total: number;
}

// Wishlist
export interface WishlistState {
  productIds: string[];
}

// Users table (keeping existing)
export const users = pgTable("users", {
  id: varchar("id", { length: 50 }).primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
