-- ============================================
-- Café Encanto - Estrutura do banco (PostgreSQL)
-- ============================================

CREATE TABLE IF NOT EXISTS products (
  id             VARCHAR(50) PRIMARY KEY,
  name           TEXT NOT NULL,
  description    TEXT NOT NULL,
  price          REAL NOT NULL,
  original_price REAL,
  category       TEXT NOT NULL,
  subcategory    TEXT,
  volume         TEXT,
  region         TEXT,
  grape          TEXT,
  country        TEXT,
  images         TEXT[] NOT NULL,
  in_stock       BOOLEAN DEFAULT TRUE,
  is_new         BOOLEAN DEFAULT FALSE,
  is_sale        BOOLEAN DEFAULT FALSE,
  featured       BOOLEAN DEFAULT FALSE,
  updated_at     TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id          VARCHAR(50) PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL,
  image       TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
  id       VARCHAR(50) PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  is_admin BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS whatsapp_contacts (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  phone      TEXT NOT NULL,
  name       TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tables (
  id         VARCHAR(50) PRIMARY KEY,
  number     TEXT NOT NULL UNIQUE,
  name       TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id               VARCHAR(50) PRIMARY KEY,
  customer_name    TEXT NOT NULL,
  customer_phone   TEXT NOT NULL,
  customer_address TEXT,
  table_number     TEXT,
  order_type       TEXT NOT NULL DEFAULT 'delivery',
  payment_method   TEXT,
  items            JSONB NOT NULL,
  total            REAL NOT NULL,
  status           TEXT NOT NULL DEFAULT 'recebido',
  notes            TEXT,
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);
