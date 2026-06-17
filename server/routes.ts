import express, { type Express, type Request, type Response, type NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { initPush, getPublicKey, sendPushToAll } from "./push";

const uploadsDir = path.resolve(process.cwd(), "uploads");

const adminSessions = new Map<string, string>();

function sanitizeExtras(input: unknown): { id: string; name: string; price: number; defaultSelected: boolean }[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((e) => {
      const name = typeof e?.name === "string" ? e.name.trim() : "";
      const price = Number(e?.price);
      const id = typeof e?.id === "string" && e.id ? e.id : randomUUID();
      return { id, name, price: isNaN(price) || price < 0 ? 0 : price, defaultSelected: e?.defaultSelected === true };
    })
    .filter((e) => e.name.length > 0)
    .slice(0, 30);
}

async function applyStockFromBody(id: string, body: any): Promise<void> {
  if (body?.trackStock === false) {
    await storage.setProductStock(id, null);
    return;
  }
  if (body?.trackStock === true) {
    await storage.setProductStock(id, {
      quantity: Number(body?.quantity) || 0,
      lowStockThreshold: Number(body?.lowStockThreshold) || 0,
    });
  }
}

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
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use("/uploads", express.static(uploadsDir));

  app.post("/api/admin/upload", requireAdmin, express.json({ limit: "16mb" }), async (req, res) => {
    try {
      const { image } = req.body as { image?: string };
      const match = typeof image === "string" ? image.match(/^data:image\/(png|jpe?g|webp|gif|heic|heif|bmp);base64,(.+)$/i) : null;
      if (!match) {
        return res.status(400).json({ error: "Imagem inválida" });
      }
      const sub = match[1].toLowerCase();
      const ext = sub === "jpeg" ? "jpg" : sub;
      const buffer = Buffer.from(match[2], "base64");
      if (buffer.length > 10 * 1024 * 1024) {
        return res.status(400).json({ error: "Imagem muito grande (máx. 10MB)" });
      }
      const fileName = `${randomUUID()}.${ext}`;
      fs.writeFileSync(path.join(uploadsDir, fileName), buffer);
      res.json({ url: `/uploads/${fileName}` });
    } catch (error) {
      res.status(500).json({ error: "Falha ao enviar imagem" });
    }
  });

  const SESSION_TTL_MS = 20 * 60 * 1000;
  const uploadSessions = new Map<string, { images: string[]; createdAt: number }>();

  function pruneSessions() {
    const now = Date.now();
    Array.from(uploadSessions.entries()).forEach(([id, s]) => {
      if (now - s.createdAt > SESSION_TTL_MS) uploadSessions.delete(id);
    });
  }

  function saveBase64Image(image?: string): string | null {
    const match = typeof image === "string" ? image.match(/^data:image\/(png|jpe?g|webp|gif|heic|heif|bmp);base64,(.+)$/i) : null;
    if (!match) return null;
    const sub = match[1].toLowerCase();
    const ext = sub === "jpeg" ? "jpg" : sub;
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > 10 * 1024 * 1024) return null;
    const fileName = `${randomUUID()}.${ext}`;
    fs.writeFileSync(path.join(uploadsDir, fileName), buffer);
    return `/uploads/${fileName}`;
  }

  app.post("/api/admin/upload-session", requireAdmin, (req, res) => {
    pruneSessions();
    const sessionId = randomUUID();
    uploadSessions.set(sessionId, { images: [], createdAt: Date.now() });
    res.json({ sessionId });
  });

  app.get("/api/upload-session/:id", (req, res) => {
    pruneSessions();
    const session = uploadSessions.get(req.params.id);
    if (!session) return res.json({ valid: false, images: [] });
    res.json({ valid: true, images: session.images });
  });

  app.post("/api/upload-session/:id/image", express.json({ limit: "16mb" }), (req, res) => {
    try {
      pruneSessions();
      const session = uploadSessions.get(req.params.id);
      if (!session) return res.status(404).json({ error: "Sessão expirada ou inválida" });
      if (session.images.length >= 10) return res.status(400).json({ error: "Limite de fotos atingido" });
      const { image } = req.body as { image?: string };
      const url = saveBase64Image(image);
      if (!url) return res.status(400).json({ error: "Imagem inválida ou muito grande (máx. 10MB)" });
      session.images.push(url);
      res.json({ url });
    } catch (error) {
      res.status(500).json({ error: "Falha ao enviar imagem" });
    }
  });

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

  app.get("/api/products/popular", async (req, res) => {
    try {
      const counts = await storage.getProductOrderCounts();
      res.json(counts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch popularity" });
    }
  });

  app.get("/api/settings", async (req, res) => {
    try {
      const popularMode = (await storage.getSetting("popular_mode")) || "manual";
      res.json({ popularMode });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.patch("/api/admin/settings", requireAdmin, async (req, res) => {
    try {
      const { popularMode } = req.body;
      if (popularMode !== "manual" && popularMode !== "auto") {
        return res.status(400).json({ error: "Invalid popularMode" });
      }
      await storage.setSetting("popular_mode", popularMode);
      res.json({ popularMode });
    } catch (error) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product || product.hidden) {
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

  app.post("/api/admin/categories", requireAdmin, async (req, res) => {
    try {
      const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
      if (!name) return res.status(400).json({ error: "Nome da categoria é obrigatório" });
      const category = await storage.addCustomCategory(name);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ error: "Failed to create category" });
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

  // Public order routes
  app.post("/api/orders", async (req, res) => {
    try {
      const { customerName, customerPhone, customerAddress, tableNumber, orderType, items, total, notes, paymentMethod } = req.body;
      if (!items || !total) {
        return res.status(400).json({ error: "Dados obrigatórios ausentes" });
      }

      const type = orderType === "mesa" ? "mesa" : "delivery";
      const resolvedName =
        (customerName && String(customerName).trim()) ||
        (type === "mesa" ? `Mesa ${tableNumber}` : "");
      if (!resolvedName) {
        return res.status(400).json({ error: "Dados obrigatórios ausentes" });
      }

      const allowedPayments = ["pix", "cartao", "entrega"];
      const normalizedPayment =
        type === "delivery" && allowedPayments.includes(paymentMethod) ? paymentMethod : null;

      if (type === "mesa") {
        if (!tableNumber) {
          return res.status(400).json({ error: "Número da mesa ausente" });
        }
        const table = await storage.getTableByNumber(String(tableNumber));
        if (!table) {
          return res.status(404).json({ error: "Mesa não encontrada" });
        }
      } else {
        if (!customerPhone) {
          return res.status(400).json({ error: "Telefone obrigatório para delivery" });
        }
        if (!customerAddress) {
          return res.status(400).json({ error: "Endereço obrigatório para delivery" });
        }
      }

      const order = await storage.createOrder({
        customerName: resolvedName,
        customerPhone: customerPhone || "Mesa",
        customerAddress: type === "delivery" ? customerAddress : null,
        tableNumber: type === "mesa" ? String(tableNumber) : null,
        orderType: type,
        paymentMethod: normalizedPayment,
        items,
        total,
        status: "recebido",
        notes: notes || null,
      });
      if (type === "delivery" && customerPhone) {
        try {
          await storage.upsertWhatsappContactByPhone(customerPhone, customerName || null);
        } catch (e) {
          console.error("Falha ao salvar contato do pedido:", e);
        }
      }
      if (type === "mesa") {
        try {
          const itemsSummary = Array.isArray(items)
            ? items.map((it: any) => `${it?.quantity || 1}x ${it?.name || "item"}`).join(", ")
            : "";
          await sendPushToAll({
            title: `🪑 Novo pedido — Mesa ${tableNumber}`,
            body: itemsSummary || "Toque para ver o pedido.",
            url: "/admin",
            tag: `mesa-order-${tableNumber}`,
            vibrate: [400, 150, 400, 150, 400],
          });
        } catch (e) {
          console.error("Falha ao enviar push do pedido de mesa:", e);
        }
      }
      try {
        const lowItems: { name: string; after: number }[] = [];
        if (Array.isArray(items)) {
          for (const it of items) {
            const pid = it?.productId || it?.id;
            const qty = Number(it?.quantity) || 0;
            if (!pid || qty <= 0) continue;
            const result = await storage.decrementStock(String(pid), qty);
            if (result && result.crossedLow) {
              lowItems.push({ name: it?.name || "Produto", after: result.after });
            }
          }
        }
        if (lowItems.length > 0) {
          let title: string;
          let body: string;
          if (lowItems.length === 1) {
            const i = lowItems[0];
            title = i.after <= 0 ? "Produto esgotado" : "Estoque acabando";
            body = i.after <= 0 ? `${i.name} esgotou no estoque.` : `${i.name} está acabando (restam ${i.after}).`;
          } else {
            const esgotados = lowItems.filter((i) => i.after <= 0).length;
            title = "Estoque acabando";
            body = `${lowItems.length} produtos com estoque baixo${esgotados > 0 ? ` (${esgotados} esgotado${esgotados > 1 ? "s" : ""})` : ""}.`;
          }
          await sendPushToAll({ title, body, url: "/admin", tag: "low-stock" });
        }
      } catch (e) {
        console.error("Falha ao atualizar estoque do pedido:", e);
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  const lookupHits = new Map<string, number[]>();
  const LOOKUP_LIMIT = 15;
  const LOOKUP_WINDOW_MS = 60_000;

  app.get("/api/orders/lookup", async (req, res) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      const now = Date.now();
      const recent = (lookupHits.get(ip) || []).filter((t) => now - t < LOOKUP_WINDOW_MS);
      if (recent.length >= LOOKUP_LIMIT) {
        return res.status(429).json({ error: "Muitas tentativas. Tente novamente em instantes." });
      }
      recent.push(now);
      lookupHits.set(ip, recent);

      const phone = String(req.query.phone || "").trim();
      if (!phone) {
        return res.json(null);
      }
      const order = await storage.getLatestOrderByPhone(phone);
      if (!order) {
        return res.json(null);
      }
      res.json({
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerAddress: order.customerAddress,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to lookup customer" });
    }
  });

  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: "Pedido não encontrado" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  // Public table lookup (used when a QR code is scanned)
  app.get("/api/tables/:number", async (req, res) => {
    try {
      const table = await storage.getTableByNumber(req.params.number);
      if (!table) {
        return res.status(404).json({ error: "Mesa não encontrada" });
      }
      res.json(table);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch table" });
    }
  });

  // Public: customer calls the waiter from the table comanda
  app.post("/api/tables/:number/call", async (req, res) => {
    try {
      const table = await storage.getTableByNumber(req.params.number);
      if (!table) {
        return res.status(404).json({ error: "Mesa não encontrada" });
      }
      await storage.addWaiterCall(table.number);
      try {
        await sendPushToAll({
          title: `🔔 Mesa ${table.number} chamando`,
          body: "O cliente está chamando o atendente.",
          url: "/admin",
          tag: `waiter-call-${table.number}`,
          vibrate: [400, 150, 400, 150, 400],
        });
      } catch (e) {
        console.error("Falha ao enviar push do chamado:", e);
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to call waiter" });
    }
  });

  // Admin routes
  app.get("/api/admin/waiter-calls", requireAdmin, async (req, res) => {
    try {
      const calls = await storage.getWaiterCalls();
      res.json(calls);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch waiter calls" });
    }
  });

  app.delete("/api/admin/waiter-calls/:number", requireAdmin, async (req, res) => {
    try {
      await storage.clearWaiterCall(req.params.number);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to clear waiter call" });
    }
  });

  // Admin routes
  app.get("/api/admin/tables", requireAdmin, async (req, res) => {
    try {
      const tables = await storage.getTables();
      res.json(tables);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tables" });
    }
  });

  app.post("/api/admin/tables", requireAdmin, async (req, res) => {
    try {
      const { number, name } = req.body;
      if (!number || typeof number !== "string" || !number.trim()) {
        return res.status(400).json({ error: "Número da mesa é obrigatório" });
      }
      const existing = await storage.getTableByNumber(number.trim());
      if (existing) {
        return res.status(409).json({ error: "Já existe uma mesa com esse número" });
      }
      const table = await storage.createTable({ number: number.trim(), name: name?.trim() || null });
      res.json(table);
    } catch (error) {
      res.status(500).json({ error: "Failed to create table" });
    }
  });

  app.delete("/api/admin/tables/:id", requireAdmin, async (req, res) => {
    try {
      const tables = await storage.getTables();
      const target = tables.find((t) => t.id === req.params.id);
      const deleted = await storage.deleteTable(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Table not found" });
      }
      if (target) await storage.clearWaiterCall(target.number);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete table" });
    }
  });

  // Admin routes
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

  // Admin order routes
  app.get("/api/admin/orders", requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      const validStatuses = ["recebido", "preparando", "a_caminho", "pronto", "entregue", "cancelado"];
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ error: "Status inválido" });
      }
      const order = await storage.updateOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ error: "Pedido não encontrado" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order status" });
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

  app.get("/api/admin/products", requireAdmin, async (req, res) => {
    try {
      const products = await storage.getProducts(true);
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.post("/api/admin/products", requireAdmin, async (req, res) => {
    try {
      const { extras, trackStock, quantity, lowStockThreshold, ...productData } = req.body;
      const product = await storage.createProduct(productData);
      if (extras !== undefined) {
        await storage.setProductExtras(product.id, sanitizeExtras(extras));
      }
      await applyStockFromBody(product.id, req.body);
      const withExtras = await storage.getProductById(product.id);
      res.json(withExtras || product);
    } catch (error) {
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.patch("/api/admin/products/:id/visibility", requireAdmin, async (req, res) => {
    try {
      const { hidden } = req.body;
      if (typeof hidden !== "boolean") {
        return res.status(400).json({ error: "hidden must be a boolean" });
      }
      const product = await storage.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      await storage.setProductHidden(req.params.id, hidden);
      res.json({ id: req.params.id, hidden });
    } catch (error) {
      res.status(500).json({ error: "Failed to update visibility" });
    }
  });

  app.patch("/api/admin/products/:id", requireAdmin, async (req, res) => {
    try {
      const { name, description, price, originalPrice, category, subcategory, volume, region, grape, country, images, inStock, isNew, isSale, featured } = req.body;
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
      if (featured !== undefined) updates.featured = featured;

      const product = await storage.updateProduct(req.params.id, updates);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      if (req.body.extras !== undefined) {
        await storage.setProductExtras(req.params.id, sanitizeExtras(req.body.extras));
      }
      await applyStockFromBody(req.params.id, req.body);
      const withExtras = await storage.getProductById(req.params.id);
      res.json(withExtras || product);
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
      await storage.setProductExtras(req.params.id, []);
      await storage.setProductStock(req.params.id, null);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  app.patch("/api/admin/products/:id/stock", requireAdmin, async (req, res) => {
    try {
      const product = await storage.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      const { quantity, adjust, lowStockThreshold, trackStock } = req.body;
      const map = await storage.getProductStockMap();
      const current = map[req.params.id];

      if (trackStock === false) {
        await storage.setProductStock(req.params.id, null);
        const updated = await storage.getProductById(req.params.id);
        return res.json(updated);
      }

      let newQuantity = current ? current.quantity : 0;
      let newThreshold = current ? current.lowStockThreshold : 0;
      if (quantity !== undefined) newQuantity = Math.max(0, Number(quantity) || 0);
      if (adjust !== undefined) newQuantity = Math.max(0, newQuantity + (Number(adjust) || 0));
      if (lowStockThreshold !== undefined) newThreshold = Math.max(0, Number(lowStockThreshold) || 0);

      await storage.setProductStock(req.params.id, { quantity: newQuantity, lowStockThreshold: newThreshold });
      const updated = await storage.getProductById(req.params.id);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update stock" });
    }
  });

  app.get("/api/push/vapid-public-key", (req, res) => {
    res.json({ publicKey: getPublicKey() });
  });

  app.post("/api/push/subscribe", requireAdmin, async (req, res) => {
    try {
      const sub = req.body?.subscription || req.body;
      if (!sub?.endpoint) {
        return res.status(400).json({ error: "Invalid subscription" });
      }
      await storage.addPushSubscription(sub);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to subscribe" });
    }
  });

  app.post("/api/push/unsubscribe", requireAdmin, async (req, res) => {
    try {
      const endpoint = req.body?.endpoint || req.body?.subscription?.endpoint;
      if (!endpoint) {
        return res.status(400).json({ error: "Missing endpoint" });
      }
      await storage.removePushSubscription(endpoint);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to unsubscribe" });
    }
  });

  app.post("/api/push/test", requireAdmin, async (req, res) => {
    try {
      const result = await sendPushToAll({
        title: "✅ Notificações funcionando!",
        body: "Este é um teste. Você receberá avisos de novos pedidos e chamados das mesas aqui.",
        url: "/admin",
        tag: "push-test",
        vibrate: [200, 100, 200],
      });
      res.json({ success: true, ...result });
    } catch (error) {
      res.status(500).json({ error: "Failed to send test push" });
    }
  });

  await initPush();

  return httpServer;
}
