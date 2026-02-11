import { type User, type InsertUser, type Product, type InsertProduct, type Category, products, categories, users } from "@shared/schema";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

const wineProducts: (InsertProduct & { id: string })[] = [
  {
    id: "1",
    name: "Vinho Tinto Cabernet Sauvignon",
    description: "Vinho tinto encorpado com notas de frutas vermelhas maduras, baunilha e especiarias. Taninos macios e final prolongado. Ideal para acompanhar carnes vermelhas grelhadas.",
    price: 89.90,
    originalPrice: null,
    category: "tintos",
    subcategory: "encorpado",
    volume: "750ml",
    region: "Vale dos Vinhedos",
    grape: "Cabernet Sauvignon",
    country: "Brasil",
    images: ["https://images.unsplash.com/photo-1586370434639-0fe43b2d32e6?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "2",
    name: "Vinho Tinto Merlot Reserva",
    description: "Merlot encorpado com aromas intensos de ameixa, cereja e toques de chocolate. Envelhecido em barris de carvalho por 12 meses. Perfeito para momentos especiais.",
    price: 129.90,
    originalPrice: 159.90,
    category: "tintos",
    subcategory: "reserva",
    volume: "750ml",
    region: "Mendoza",
    grape: "Merlot",
    country: "Argentina",
    images: ["https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "3",
    name: "Vinho Tinto Malbec Argentino",
    description: "Malbec clássico argentino com aromas de frutas negras, violetas e especiarias. Corpo médio a encorpado com taninos aveludados. Harmoniza com churrasco e massas.",
    price: 79.90,
    originalPrice: null,
    category: "tintos",
    subcategory: "medio",
    volume: "750ml",
    region: "Mendoza",
    grape: "Malbec",
    country: "Argentina",
    images: ["https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "4",
    name: "Vinho Tinto Pinot Noir",
    description: "Pinot Noir elegante e delicado com notas de cereja, framboesa e um toque terroso. Corpo leve a médio, ideal para pratos leves e aves.",
    price: 149.90,
    originalPrice: null,
    category: "tintos",
    subcategory: "leve",
    volume: "750ml",
    region: "Borgonha",
    grape: "Pinot Noir",
    country: "Franca",
    images: ["https://images.unsplash.com/photo-1474722883778-792e7990302f?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "5",
    name: "Vinho Tinto Carmenere Gran Reserva",
    description: "Carmenere chileno com aromas de pimenta verde, frutas negras e especiarias. Envelhecido 18 meses em carvalho francês. Excelente com carnes e queijos.",
    price: 169.90,
    originalPrice: 219.90,
    category: "tintos",
    subcategory: "gran-reserva",
    volume: "750ml",
    region: "Valle de Colchagua",
    grape: "Carmenere",
    country: "Chile",
    images: ["https://images.unsplash.com/photo-1566995541428-f2246c17cda1?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "6",
    name: "Vinho Tinto Tannat Premium",
    description: "Tannat uruguaio intenso com aromas de amora, cassis e notas de tabaco. Taninos firmes e final persistente. Perfeito para carnes assadas.",
    price: 119.90,
    originalPrice: null,
    category: "tintos",
    subcategory: "premium",
    volume: "750ml",
    region: "Canelones",
    grape: "Tannat",
    country: "Uruguai",
    images: ["https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "7",
    name: "Vinho Branco Chardonnay",
    description: "Chardonnay refrescante com aromas de frutas tropicais, pêssego e um toque de baunilha. Corpo médio com acidez equilibrada. Ideal para frutos do mar.",
    price: 69.90,
    originalPrice: null,
    category: "brancos",
    subcategory: "seco",
    volume: "750ml",
    region: "Valle Central",
    grape: "Chardonnay",
    country: "Chile",
    images: ["https://images.unsplash.com/photo-1558001373-7b93ee48ffa0?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "8",
    name: "Vinho Branco Sauvignon Blanc",
    description: "Sauvignon Blanc vibrante com notas cítricas, maracujá e ervas frescas. Refrescante e com acidez marcante. Perfeito para saladas e peixes grelhados.",
    price: 59.90,
    originalPrice: null,
    category: "brancos",
    subcategory: "seco",
    volume: "750ml",
    region: "Marlborough",
    grape: "Sauvignon Blanc",
    country: "Nova Zelandia",
    images: ["https://images.unsplash.com/photo-1566552881560-0be862a7c445?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "9",
    name: "Vinho Branco Riesling Doce",
    description: "Riesling aromático e levemente doce com notas de pêssego, mel e flores brancas. Acidez refrescante que equilibra a doçura. Harmoniza com sobremesas e queijos.",
    price: 89.90,
    originalPrice: 109.90,
    category: "brancos",
    subcategory: "doce",
    volume: "750ml",
    region: "Alsacia",
    grape: "Riesling",
    country: "Franca",
    images: ["https://images.unsplash.com/photo-1584916201218-f4242ceb4809?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "10",
    name: "Vinho Rose Provence",
    description: "Rosé elegante de Provence com aromas delicados de morango, pêssego e flores. Corpo leve e refrescante. Ideal para dias quentes e aperitivos.",
    price: 99.90,
    originalPrice: null,
    category: "roses",
    subcategory: "seco",
    volume: "750ml",
    region: "Provence",
    grape: "Grenache, Syrah",
    country: "Franca",
    images: ["https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "11",
    name: "Vinho Rose Nacional",
    description: "Rosé brasileiro fresco e frutado com notas de morango e framboesa. Leve e agradável, perfeito para harmonizar com peixes e frutos do mar.",
    price: 49.90,
    originalPrice: null,
    category: "roses",
    subcategory: "frutado",
    volume: "750ml",
    region: "Serra Gaucha",
    grape: "Merlot",
    country: "Brasil",
    images: ["https://images.unsplash.com/photo-1560148218-1a83060f7b32?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "12",
    name: "Espumante Brut",
    description: "Espumante brut com perlage fina e persistente. Aromas de maçã verde, pão tostado e notas cítricas. Ideal para celebrações e aperitivos.",
    price: 79.90,
    originalPrice: null,
    category: "espumantes",
    subcategory: "brut",
    volume: "750ml",
    region: "Serra Gaucha",
    grape: "Chardonnay, Pinot Noir",
    country: "Brasil",
    images: ["https://images.unsplash.com/photo-1594372365401-3b5ff14eee78?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "13",
    name: "Espumante Moscatel",
    description: "Espumante moscatel aromático e levemente doce com notas de lichia, pêssego e flores. Perfeito para brindar momentos especiais e acompanhar sobremesas.",
    price: 54.90,
    originalPrice: null,
    category: "espumantes",
    subcategory: "moscatel",
    volume: "750ml",
    region: "Serra Gaucha",
    grape: "Moscato",
    country: "Brasil",
    images: ["https://images.unsplash.com/photo-1549187774-b4e9b0445b41?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "14",
    name: "Prosecco Italiano",
    description: "Prosecco DOC com borbulhas delicadas e aromas de maçã, pera e flores brancas. Fresco e versátil, ideal para aperitivos e celebrações.",
    price: 119.90,
    originalPrice: 149.90,
    category: "espumantes",
    subcategory: "prosecco",
    volume: "750ml",
    region: "Veneto",
    grape: "Glera",
    country: "Italia",
    images: ["https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "15",
    name: "Vinho do Porto Tawny 10 Anos",
    description: "Porto Tawny com 10 anos de envelhecimento. Aromas complexos de frutos secos, caramelo, baunilha e especiarias. Final longo e aveludado.",
    price: 189.90,
    originalPrice: null,
    category: "sobremesa",
    subcategory: "porto",
    volume: "750ml",
    region: "Douro",
    grape: "Touriga Nacional",
    country: "Portugal",
    images: ["https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "16",
    name: "Vinho Tinto Syrah/Shiraz",
    description: "Syrah potente com aromas de amora, pimenta preta e notas defumadas. Corpo encorpado com taninos estruturados. Excelente com carnes vermelhas e queijos curados.",
    price: 99.90,
    originalPrice: null,
    category: "tintos",
    subcategory: "encorpado",
    volume: "750ml",
    region: "Barossa Valley",
    grape: "Syrah",
    country: "Australia",
    images: ["https://images.unsplash.com/photo-1568213816046-0ee1c42bd559?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "17",
    name: "Vinho Tinto Tempranillo Rioja",
    description: "Tempranillo espanhol com aromas de cereja, tabaco e couro. Envelhecido em carvalho americano. Corpo médio com final elegante.",
    price: 139.90,
    originalPrice: 179.90,
    category: "tintos",
    subcategory: "reserva",
    volume: "750ml",
    region: "Rioja",
    grape: "Tempranillo",
    country: "Espanha",
    images: ["https://images.unsplash.com/photo-1567529692333-de9fd6772897?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: true,
  },
  {
    id: "18",
    name: "Vinho Branco Moscato",
    description: "Moscato italiano levemente frisante e doce com aromas de pêssego, damasco e flores. Baixo teor alcoólico. Perfeito para aperitivos e sobremesas leves.",
    price: 44.90,
    originalPrice: null,
    category: "brancos",
    subcategory: "doce",
    volume: "750ml",
    region: "Piemonte",
    grape: "Moscato",
    country: "Italia",
    images: ["https://images.unsplash.com/photo-1600320844678-1e236e4bcbc3?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "19",
    name: "Kit Degustacao Tintos - 3 Garrafas",
    description: "Kit especial com 3 vinhos tintos selecionados: Cabernet Sauvignon, Merlot e Malbec. Ideal para quem quer conhecer diferentes uvas e regiões.",
    price: 199.90,
    originalPrice: 299.70,
    category: "kits",
    subcategory: "degustacao",
    volume: "3x 750ml",
    region: "Diversos",
    grape: "Variadas",
    country: "Diversos",
    images: ["https://images.unsplash.com/photo-1504279577054-acfeccf8fc52?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: true,
  },
  {
    id: "20",
    name: "Kit Presente Premium - 2 Garrafas + Acessorios",
    description: "Kit presente com 2 vinhos premium selecionados acompanhados de saca-rolhas profissional e cortador de lacre. Embalagem especial para presente.",
    price: 299.90,
    originalPrice: 399.90,
    category: "kits",
    subcategory: "presente",
    volume: "2x 750ml",
    region: "Diversos",
    grape: "Variadas",
    country: "Diversos",
    images: ["https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "21",
    name: "Vinho Tinto Chianti Classico",
    description: "Chianti Classico DOCG com aromas de cereja, violeta e especiarias. Taninos equilibrados e acidez vibrante. Harmoniza perfeitamente com massas e pizzas.",
    price: 109.90,
    originalPrice: null,
    category: "tintos",
    subcategory: "medio",
    volume: "750ml",
    region: "Toscana",
    grape: "Sangiovese",
    country: "Italia",
    images: ["https://images.unsplash.com/photo-1578911373434-0cb395d2cbfb?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
  {
    id: "22",
    name: "Champagne Brut Classique",
    description: "Champagne francês com borbulhas finas e persistentes. Aromas de brioche, frutas cítricas e amêndoas. Para as celebrações mais especiais.",
    price: 349.90,
    originalPrice: null,
    category: "espumantes",
    subcategory: "champagne",
    volume: "750ml",
    region: "Champagne",
    grape: "Chardonnay, Pinot Noir",
    country: "Franca",
    images: ["https://images.unsplash.com/photo-1592483648228-b35146a4330c?w=600&q=80"],
    inStock: true,
    isNew: true,
    isSale: false,
  },
  {
    id: "23",
    name: "Vinho Tinto Blend Premium",
    description: "Blend exclusivo de Cabernet Sauvignon, Merlot e Cabernet Franc. Complexo e elegante com aromas de cassis, cedro e chocolate amargo.",
    price: 199.90,
    originalPrice: 259.90,
    category: "tintos",
    subcategory: "premium",
    volume: "750ml",
    region: "Serra Gaucha",
    grape: "Blend",
    country: "Brasil",
    images: ["https://images.unsplash.com/photo-1560148218-1a83060f7b32?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: true,
  },
  {
    id: "24",
    name: "Vinho Verde Portugues",
    description: "Vinho Verde fresco e jovem com notas cítricas e florais. Levemente efervescente, ideal para dias quentes e frutos do mar.",
    price: 54.90,
    originalPrice: null,
    category: "brancos",
    subcategory: "leve",
    volume: "750ml",
    region: "Minho",
    grape: "Alvarinho, Loureiro",
    country: "Portugal",
    images: ["https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=600&q=80"],
    inStock: true,
    isNew: false,
    isSale: false,
  },
];

const wineCategories: Category[] = [
  {
    id: "tintos",
    name: "Vinhos Tintos",
    slug: "tintos",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=600&q=80",
    description: "Tintos encorpados e elegantes para todas as ocasioes",
  },
  {
    id: "brancos",
    name: "Vinhos Brancos",
    slug: "brancos",
    image: "https://images.unsplash.com/photo-1558001373-7b93ee48ffa0?w=600&q=80",
    description: "Brancos refrescantes e aromáticos",
  },
  {
    id: "roses",
    name: "Vinhos Rose",
    slug: "roses",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&q=80",
    description: "Roses frescos e versáteis",
  },
  {
    id: "espumantes",
    name: "Espumantes",
    slug: "espumantes",
    image: "https://images.unsplash.com/photo-1594372365401-3b5ff14eee78?w=600&q=80",
    description: "Espumantes para celebrar os melhores momentos",
  },
  {
    id: "sobremesa",
    name: "Vinhos de Sobremesa",
    slug: "sobremesa",
    image: "https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=600&q=80",
    description: "Vinhos doces e licorosos",
  },
  {
    id: "kits",
    name: "Kits & Presentes",
    slug: "kits",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&q=80",
    description: "Kits especiais e ideias para presente",
  },
  {
    id: "promocoes",
    name: "Promocoes",
    slug: "promocoes",
    image: "https://images.unsplash.com/photo-1504279577054-acfeccf8fc52?w=600&q=80",
    description: "Ofertas imperdíveis",
  },
];

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getCategories(): Promise<Category[]>;
  createProduct(product: InsertProduct & { id?: string }): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  initializeData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async initializeData(): Promise<void> {
    const existingProducts = await db.select().from(products);
    if (existingProducts.length === 0) {
      for (const product of wineProducts) {
        await db.insert(products).values(product).onConflictDoNothing();
      }
    }

    const existingCategories = await db.select().from(categories);
    if (existingCategories.length === 0) {
      for (const category of wineCategories) {
        await db.insert(categories).values(category).onConflictDoNothing();
      }
    }

    const existingAdmin = await this.getUserByUsername("admin");
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await db.insert(users).values({
        id: randomUUID(),
        username: "admin",
        password: hashedPassword,
        isAdmin: true,
      });
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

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
    return db.select().from(products);
  }

  async getProductById(id: string): Promise<Product | undefined> {
    const result = await db.select().from(products).where(eq(products.id, id));
    return result[0];
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    if (category === "promocoes") {
      return db.select().from(products).where(eq(products.isSale, true));
    }
    return db.select().from(products).where(eq(products.category, category));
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
    const result = await db.update(products).set(updates).where(eq(products.id, id)).returning();
    return result[0];
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
