import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";

const adminSessions = new Map<string, string>();

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token || !adminSessions.has(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/products", async (req, res) => {
    try {
      const { category } = req.query;
      let products;
      if (category && typeof category === "string") {
        products = await storage.getProductsByCategory(category);
      } else {
        products = await storage.getProducts();
      }
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.post("/api/whatsapp-contacts", async (req, res) => {
    try {
      const { phone, name } = req.body;
      if (!phone || typeof phone !== "string") {
        return res.status(400).json({ error: "Phone is required" });
      }
      const contact = await storage.createWhatsappContact({ phone, name: name || null });
      res.json(contact);
    } catch (error) {
      res.status(500).json({ error: "Failed to save contact" });
    }
  });

  app.get("/api/admin/whatsapp-contacts", requireAdmin, async (req, res) => {
    try {
      const contacts = await storage.getWhatsappContacts();
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.post("/api/admin/whatsapp-contacts", requireAdmin, async (req, res) => {
    try {
      const { phone, name } = req.body;
      if (!phone || typeof phone !== "string") {
        return res.status(400).json({ error: "Phone is required" });
      }
      const contact = await storage.createWhatsappContact({ phone, name: name || null });
      res.json(contact);
    } catch (error) {
      res.status(500).json({ error: "Failed to save contact" });
    }
  });

  app.delete("/api/admin/whatsapp-contacts/:id", requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteWhatsappContact(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete contact" });
    }
  });

  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user || !user.isAdmin) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = randomUUID();
      adminSessions.set(token, user.id);
      res.json({ token, username: user.username });
    } catch (error) {
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/admin/logout", requireAdmin, (req, res) => {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (token) adminSessions.delete(token);
    res.json({ success: true });
  });

  app.get("/api/admin/verify", requireAdmin, (req, res) => {
    res.json({ valid: true });
  });

  app.post("/api/admin/products", requireAdmin, async (req, res) => {
    try {
      const product = await storage.createProduct(req.body);
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.patch("/api/admin/products/:id", requireAdmin, async (req, res) => {
    try {
      const { name, description, price, originalPrice, category, subcategory, volume, region, grape, country, images, inStock, isNew, isSale } = req.body;
      const updates: Record<string, any> = {};
      if (name !== undefined) updates.name = name;
      if (description !== undefined) updates.description = description;
      if (price !== undefined) updates.price = Number(price);
      if (originalPrice !== undefined) updates.originalPrice = originalPrice === null ? null : Number(originalPrice);
      if (category !== undefined) updates.category = category;
      if (subcategory !== undefined) updates.subcategory = subcategory;
      if (volume !== undefined) updates.volume = volume;
      if (region !== undefined) updates.region = region;
      if (grape !== undefined) updates.grape = grape;
      if (country !== undefined) updates.country = country;
      if (images !== undefined) updates.images = Array.isArray(images) ? images : [images];
      if (inStock !== undefined) updates.inStock = inStock;
      if (isNew !== undefined) updates.isNew = isNew;
      if (isSale !== undefined) updates.isSale = isSale;

      const product = await storage.updateProduct(req.params.id, updates);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      console.error("Failed to update product:", error);
      res.status(500).json({ error: "Failed to update product", details: error?.message });
    }
  });

  app.delete("/api/admin/products/:id", requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  return httpServer;
}
