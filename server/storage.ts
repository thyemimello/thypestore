import { type User, type InsertUser, type Product, type InsertProduct, type Category, type WhatsappContact, type InsertWhatsappContact, type Order, type InsertOrder, products, categories, users, whatsappContacts, orders } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

const cafeProducts: (InsertProduct & { id: string })[] = [
  // === CAFÉS ESPECIAIS ===
  {
    id: "c01",
    name: "Espresso Tradicional",
    description: "Café espresso clássico, encorpado e aromático. Grãos selecionados, extração perfeita, crema dourada. O começo ideal para qualquer dia.",
    price: 8,
    originalPrice: null,
    category: "cafes",
    subcategory: "espresso",
    volume: "50ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "c02",
    name: "Cappuccino Cremoso",
    description: "Espresso encorpado com leite vaporizado e espuma fina e aveludada. Equilibrio perfeito entre café e cremosidade. Servido quentinho.",
    price: 14,
    originalPrice: null,
    category: "cafes",
    subcategory: "cappuccino",
    volume: "180ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1534778101976-62847782c213?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "c03",
    name: "Latte Macchiato",
    description: "Leite vaporizado com espuma suave e um toque generoso de espresso. Sabor delicado, textura cremosa e apresentação linda. Perfeito para a tarde.",
    price: 16,
    originalPrice: null,
    category: "cafes",
    subcategory: "latte",
    volume: "300ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "c04",
    name: "Mocha Especial",
    description: "Espresso com chocolate belga, leite vaporizado e chantilly artesanal. Uma experiência indulgente de café e chocolate em cada gole.",
    price: 18,
    originalPrice: 22,
    category: "cafes",
    subcategory: "mocha",
    volume: "300ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "c05",
    name: "Cold Brew",
    description: "Café extraído a frio por 12 horas. Sabor suave, levemente adocicado e com baixa acidez. Servido com gelo e opcional de leite.",
    price: 16,
    originalPrice: null,
    category: "cafes",
    subcategory: "cold-brew",
    volume: "300ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "c06",
    name: "Café com Leite",
    description: "O clássico brasileiro de sempre. Café coado fresquinho com leite integral quentinho. Simples, gostoso e reconfortante.",
    price: 10,
    originalPrice: null,
    category: "cafes",
    subcategory: "cafe-leite",
    volume: "250ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1592663527359-cf6642f54cff?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "c07",
    name: "Affogato",
    description: "Uma bola de sorvete de creme artesanal com um shot de espresso quente derramado por cima. Quente e frio em perfeita harmonia.",
    price: 22,
    originalPrice: null,
    category: "cafes",
    subcategory: "affogato",
    volume: "200ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "c08",
    name: "Flat White",
    description: "Espresso duplo com leite vaporizado texturizado em pequena quantidade. Sabor intenso de café com cremosidade. Favorito dos apreciadores.",
    price: 15,
    originalPrice: null,
    category: "cafes",
    subcategory: "flat-white",
    volume: "200ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "c09",
    name: "Café Filtrado",
    description: "Café especial preparado no método pour over, realçando notas frutadas e florais do grão. Limpo, delicado e aromático.",
    price: 9,
    originalPrice: null,
    category: "cafes",
    subcategory: "filtrado",
    volume: "200ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "c10",
    name: "Cortado",
    description: "Espresso duplo com uma pequena quantidade de leite vaporizado para suavizar a acidez. Equilibrado e saboroso para quem ama café.",
    price: 12,
    originalPrice: null,
    category: "cafes",
    subcategory: "cortado",
    volume: "120ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1512568400610-62da28bc8a13?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },

  // === DOCES & SOBREMESAS ===
  {
    id: "d01",
    name: "Croissant de Manteiga",
    description: "Croissant folhado artesanal feito com manteiga francesa. Crocante por fora, macio e amanteigado por dentro. Assado diariamente.",
    price: 12,
    originalPrice: null,
    category: "doces",
    subcategory: "croissant",
    volume: "100g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "d02",
    name: "Torta de Limão",
    description: "Massa amanteigada crocante com creme de limão siciliano e merengue tostado na hora. Azedinho na medida certa, irresistível.",
    price: 18,
    originalPrice: 22,
    category: "doces",
    subcategory: "torta",
    volume: "150g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1519915028121-7d3463d5b1ff?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "d03",
    name: "Bolo de Cenoura",
    description: "Clássico bolo de cenoura fofo com cobertura de chocolate brigadeiro. Receita da vovó, feito com cenouras frescas todo dia.",
    price: 14,
    originalPrice: null,
    category: "doces",
    subcategory: "bolo",
    volume: "120g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "d04",
    name: "Cheesecake de Morango",
    description: "Base de biscoito amanteigado, recheio cremoso de cream cheese e calda fresca de morango. Uma sobremesa sofisticada e deliciosa.",
    price: 22,
    originalPrice: null,
    category: "doces",
    subcategory: "cheesecake",
    volume: "160g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "d05",
    name: "Brownie de Chocolate",
    description: "Brownie intenso de chocolate belga com nozes tostadas. Denso, úmido e fudgy. Servido morno com sorvete de creme opcional.",
    price: 14,
    originalPrice: null,
    category: "doces",
    subcategory: "brownie",
    volume: "100g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "d06",
    name: "Cinnamon Roll",
    description: "Pão doce artesanal enrolado com canela e açúcar mascavo, coberto com glacê de baunilha. Macio, perfumado e viciante.",
    price: 16,
    originalPrice: 20,
    category: "doces",
    subcategory: "roll",
    volume: "150g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1509365390695-33aee754301f?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: true,
  },
  {
    id: "d07",
    name: "Torta de Maçã",
    description: "Torta americana com maçãs caramelizadas, canela e massa folhada crocante. Servida quentinha com uma bola de sorvete.",
    price: 18,
    originalPrice: null,
    category: "doces",
    subcategory: "torta",
    volume: "150g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "d08",
    name: "Cookie de Chocolate",
    description: "Cookie americano crocante por fora e macio por dentro com gotas generosas de chocolate meio amargo. Assado na hora do pedido.",
    price: 8,
    originalPrice: null,
    category: "doces",
    subcategory: "cookie",
    volume: "80g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },

  // === SALGADOS & LANCHES ===
  {
    id: "s01",
    name: "Pão de Queijo",
    description: "Pão de queijo mineiro tradicional feito com polvilho azedo e queijo meia-cura. Crocante por fora e puxento por dentro. Assado na hora.",
    price: 8,
    originalPrice: null,
    category: "salgados",
    subcategory: "pao-queijo",
    volume: "80g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "s02",
    name: "Quiche de Alho-Poró",
    description: "Quiche francesa com massa amanteigada, recheio cremoso de alho-poró e queijo gruyère. Elegante, saborosa e sofisticada.",
    price: 18,
    originalPrice: null,
    category: "salgados",
    subcategory: "quiche",
    volume: "200g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "s03",
    name: "Croissant de Presunto e Queijo",
    description: "Croissant folhado recheado com presunto cozido e queijo prato derretido. Gratinado na hora, irresistível para um lanche.",
    price: 18,
    originalPrice: 22,
    category: "salgados",
    subcategory: "croissant",
    volume: "150g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "s04",
    name: "Sanduíche Natural de Frango",
    description: "Pão de forma integral com frango desfiado temperado, cream cheese, tomate e alface frescos. Leve, nutritivo e saboroso.",
    price: 22,
    originalPrice: null,
    category: "salgados",
    subcategory: "sanduiche",
    volume: "250g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "s05",
    name: "Wrap de Frango Grelhado",
    description: "Tortilla integral com frango grelhado, mix de folhas, tomate cereja, cream cheese de ervas e molho especial da casa.",
    price: 24,
    originalPrice: null,
    category: "salgados",
    subcategory: "wrap",
    volume: "280g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "s06",
    name: "Empada de Frango",
    description: "Empada artesanal com massa crocante e recheio generoso de frango com catupiry e azeitonas. Assada fresquinha todo dia.",
    price: 12,
    originalPrice: null,
    category: "salgados",
    subcategory: "empada",
    volume: "120g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1509722747041-616f39b57569?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "s07",
    name: "Tábua de Frios",
    description: "Seleção de queijos artesanais, frios especiais, frutas frescas, geleias e torradinhas. Perfeita para compartilhar.",
    price: 48,
    originalPrice: null,
    category: "salgados",
    subcategory: "tabua",
    volume: "400g",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },

  // === BEBIDAS FRIAS ===
  {
    id: "b01",
    name: "Suco de Laranja Natural",
    description: "Suco feito na hora com laranjas frescas selecionadas. Puro, vitamínico e refrescante. Sem adição de açúcar ou conservantes.",
    price: 12,
    originalPrice: null,
    category: "bebidas",
    subcategory: "suco",
    volume: "350ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "b02",
    name: "Limonada Suíça",
    description: "Limão siciliano batido com leite condensado, gelo e raspas de limão. Cremosa, cítrica e refrescante. O clássico que nunca decepciona.",
    price: 14,
    originalPrice: null,
    category: "bebidas",
    subcategory: "limonada",
    volume: "400ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "b03",
    name: "Smoothie de Morango",
    description: "Morango, iogurte grego, mel e granola. Batido cremoso, nutritivo e delicioso. Perfeito para um café da manhã completo.",
    price: 18,
    originalPrice: 22,
    category: "bebidas",
    subcategory: "smoothie",
    volume: "400ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1553530979-212e0aca26bb?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "b04",
    name: "Chá Gelado de Pêssego",
    description: "Chá preto infusionado com pêssego fresco, servido gelado com hortelã. Refrescante, levemente adocicado e sofisticado.",
    price: 12,
    originalPrice: null,
    category: "bebidas",
    subcategory: "cha",
    volume: "400ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "b05",
    name: "Vitamina de Frutas",
    description: "Banana, morango, manga e leite integral batidos fresquinhos. Cremosa, nutritiva e cheia de vitaminas para dar energia.",
    price: 16,
    originalPrice: null,
    category: "bebidas",
    subcategory: "vitamina",
    volume: "400ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "b06",
    name: "Água de Coco",
    description: "Água de coco natural servida geladinha. Hidratante, leve e refrescante. Direto do coco verde para você.",
    price: 10,
    originalPrice: null,
    category: "bebidas",
    subcategory: "agua-coco",
    volume: "300ml",
    region: null,
    grape: null,
    country: null,
    images: ["https://images.unsplash.com/photo-1630431342003-2b0c8048ea8b?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
];

const cafeCategories = [
  {
    id: "cafes",
    name: "Cafés Especiais",
    slug: "cafes",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80",
    description: "Grãos selecionados, preparo artesanal e muito sabor em cada xícara",
  },
  {
    id: "doces",
    name: "Doces & Sobremesas",
    slug: "doces",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&q=80",
    description: "Tortas, bolos e delícias artesanais feitas com amor todo dia",
  },
  {
    id: "salgados",
    name: "Salgados & Lanches",
    slug: "salgados",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
    description: "Pães frescos, quiches e lanches para qualquer hora do dia",
  },
  {
    id: "bebidas",
    name: "Bebidas Frias",
    slug: "bebidas",
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=600&q=80",
    description: "Sucos, smoothies e bebidas geladas para se refrescar",
  },
];

export interface IStorage {
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getCategories(): Promise<Category[]>;
  createProduct(product: InsertProduct & { id?: string }): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  createWhatsappContact(contact: InsertWhatsappContact): Promise<WhatsappContact>;
  getWhatsappContacts(): Promise<WhatsappContact[]>;
  deleteWhatsappContact(id: number): Promise<boolean>;
  createOrder(order: InsertOrder): Promise<Order>;
  getOrderById(id: string): Promise<Order | undefined>;
  getOrders(): Promise<Order[]>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
}

async function initializeData() {
  try {
    const existingCategories = await db.select().from(categories);
    if (existingCategories.length === 0) {
      await db.insert(categories).values(cafeCategories);
      console.log("Categories initialized");
    } else {
      await db.delete(categories);
      await db.insert(categories).values(cafeCategories);
      console.log("Categories updated to café");
    }

    const existingProducts = await db.select().from(products);
    const hasWineProducts = existingProducts.some(p =>
      p.category === "tintos" || p.category === "brancos"
    );

    if (existingProducts.length === 0 || hasWineProducts) {
      if (hasWineProducts) {
        await db.delete(products);
        console.log("Deleted old wine products");
      }
      for (const product of cafeProducts) {
        await db.insert(products).values(product).onConflictDoNothing();
      }
      console.log(`Initialized ${cafeProducts.length} café products`);
    }

    const existingUsers = await db.select().from(users);
    if (existingUsers.length === 0) {
      const hashedPassword = await bcrypt.hash("Senha123@Xavier", 10);
      await db.insert(users).values({
        id: randomUUID(),
        username: "admin",
        password: hashedPassword,
        isAdmin: true,
      });
      console.log("Admin user created");
    }

    // Create orders table if not exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(50) PRIMARY KEY,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        customer_address TEXT,
        table_number TEXT,
        order_type TEXT NOT NULL DEFAULT 'delivery',
        items JSONB NOT NULL,
        total REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'recebido',
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);

  } catch (error) {
    console.error("Error initializing data:", error);
  }
}

initializeData();

class DatabaseStorage implements IStorage {
  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const result = await db.insert(users).values({ ...insertUser, password: hashedPassword, id }).returning();
    return result[0];
  }

  async getProducts(): Promise<Product[]> {
    return db.select().from(products).orderBy(desc(products.updatedAt));
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const result = await db.select().from(products).where(eq(products.id, id));
    return result[0];
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return db.select().from(products).where(eq(products.category, category)).orderBy(desc(products.updatedAt));
  }

  async getCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async createProduct(product: InsertProduct & { id?: string }): Promise<Product> {
    const id = product.id || randomUUID();
    const result = await db.insert(products).values({ ...product, id }).returning();
    return result[0];
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const result = await db.update(products).set({ ...updates, updatedAt: new Date() }).where(eq(products.id, id)).returning();
    return result[0];
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  async createWhatsappContact(contact: InsertWhatsappContact): Promise<WhatsappContact> {
    const result = await db.insert(whatsappContacts).values(contact).returning();
    return result[0];
  }

  async getWhatsappContacts(): Promise<WhatsappContact[]> {
    return db.select().from(whatsappContacts).orderBy(desc(whatsappContacts.createdAt));
  }

  async deleteWhatsappContact(id: number): Promise<boolean> {
    const result = await db.delete(whatsappContacts).where(eq(whatsappContacts.id, id)).returning();
    return result.length > 0;
  }

  async createOrder(orderData: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const result = await pool.query(
      `INSERT INTO orders (id, customer_name, customer_phone, customer_address, table_number, order_type, items, total, status, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        id,
        orderData.customerName,
        orderData.customerPhone,
        orderData.customerAddress || null,
        orderData.tableNumber || null,
        orderData.orderType || "delivery",
        JSON.stringify(orderData.items),
        orderData.total,
        orderData.status || "recebido",
        orderData.notes || null,
      ]
    );
    return this.mapOrder(result.rows[0]);
  }

  async getOrderById(id: string): Promise<Order | undefined> {
    const result = await pool.query(`SELECT * FROM orders WHERE id = $1`, [id]);
    if (result.rows.length === 0) return undefined;
    return this.mapOrder(result.rows[0]);
  }

  async getOrders(): Promise<Order[]> {
    const result = await pool.query(`SELECT * FROM orders ORDER BY created_at DESC`);
    return result.rows.map(this.mapOrder);
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const result = await pool.query(
      `UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );
    if (result.rows.length === 0) return undefined;
    return this.mapOrder(result.rows[0]);
  }

  private mapOrder(row: any): Order {
    return {
      id: row.id,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      customerAddress: row.customer_address,
      tableNumber: row.table_number,
      orderType: row.order_type,
      items: typeof row.items === "string" ? JSON.parse(row.items) : row.items,
      total: row.total,
      status: row.status,
      notes: row.notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export const storage = new DatabaseStorage();
