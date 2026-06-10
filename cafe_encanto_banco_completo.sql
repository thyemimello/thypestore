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
-- ============================================
-- Café Encanto - Dados (seed) completos
-- Gerado em 2026-06-10T22:48:46.594Z
-- ============================================

BEGIN;

-- USERS (admin: usuario admin / senha Senha123@Xavier)
INSERT INTO users (id, username, password, is_admin) VALUES ('3ec6b4db-1ef2-479b-9a3f-5fb0baade11a', 'admin', '$2b$10$EH3iuiixtlMJd3ZWfMQVM.FvUGAB/b8QF5B2o3vmpyXv0GrvCGeMO', TRUE);

-- CATEGORIES
INSERT INTO categories (id, name, slug, image, description) VALUES ('bebidas', 'Bebidas Frias', 'bebidas', 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80', 'Sucos, smoothies e bebidas geladas para se refrescar');
INSERT INTO categories (id, name, slug, image, description) VALUES ('cafes', 'Cafés Especiais', 'cafes', 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=600&q=80', 'Grãos selecionados, preparo artesanal e muito sabor em cada xícara');
INSERT INTO categories (id, name, slug, image, description) VALUES ('doces', 'Doces & Sobremesas', 'doces', 'https://images.unsplash.com/photo-1583338917451-face2751d8d5?w=600&q=80', 'Tortas, bolos e delícias artesanais feitas com amor todo dia');
INSERT INTO categories (id, name, slug, image, description) VALUES ('salgados', 'Salgados & Lanches', 'salgados', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80', 'Pães frescos, quiches e lanches para qualquer hora do dia');

-- SETTINGS
INSERT INTO settings (key, value) VALUES ('popular_mode', 'manual');

-- TABLES (mesas)
INSERT INTO tables (id, number, name, created_at) VALUES ('29a8657d-f193-453b-b2c8-781e15ee02cd', '7', 'Varanda', '2026-06-10T20:50:21.203Z');

-- PRODUCTS (31 itens do cardapio)
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('b04', 'Chá Gelado de Pêssego', 'Chá preto com pêssego fresco, servido gelado com hortelã. Refrescante e levemente adocicado.', 12, NULL, 'bebidas', 'cha', '400ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80"}', TRUE, TRUE, FALSE, FALSE, '2026-06-10T22:00:51.933Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('b02', 'Limonada Suíça', 'Limão siciliano batido com leite condensado e gelo. Cremosa, cítrica e refrescante. Clássico que nunca decepciona.', 14, NULL, 'bebidas', 'limonada', '400ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80"}', TRUE, FALSE, FALSE, TRUE, '2026-06-10T22:00:51.927Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('b03', 'Smoothie de Morango', 'Morango, iogurte grego e mel. Batido cremoso, nutritivo e delicioso. Perfeito para um café da manhã completo.', 18, 22, 'bebidas', 'smoothie', '400ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=600&q=80"}', TRUE, FALSE, TRUE, TRUE, '2026-06-10T22:00:51.930Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('b01', 'Suco de Laranja Natural', 'Suco feito na hora com laranjas frescas. Puro, vitamínico e refrescante. Sem açúcar ou conservantes.', 12, NULL, 'bebidas', 'suco', '350ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.922Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('b05', 'Vitamina de Frutas', 'Banana, morango, manga e leite batidos fresquinhos. Cremosa, nutritiva e cheia de vitaminas.', 16, NULL, 'bebidas', 'vitamina', '400ml', NULL, NULL, NULL, '{"https://media.istockphoto.com/id/453010753/photo/three-fruit-juice-glasses-surrounded-by-colorful-fruits.jpg?s=612x612&w=0&k=20&c=Uv8afaSP3GFNB5qG3ZXgzZXBhLlGFFdR27hMOGHO_2k="}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.936Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('b06', 'Água de Coco', 'Água de coco natural geladinha. Hidratante, leve e refrescante. Direto do coco verde para você.', 10, NULL, 'bebidas', 'agua-coco', '300ml', NULL, NULL, NULL, '{"https://mauritianfoodsonline.com/wp-content/uploads/2024/08/hty.jpg"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.939Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c07', 'Affogato', 'Uma bola de sorvete de creme artesanal com um shot de espresso quente. Quente e frio em perfeita harmonia.', 22, NULL, 'cafes', 'affogato', '200ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1488900128323-21503983a07e?w=600&q=80"}', TRUE, TRUE, FALSE, FALSE, '2026-06-10T22:00:51.847Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c09', 'Café Filtrado', 'Café especial no método pour over, realçando notas frutadas e florais. Limpo, delicado e aromático.', 9, NULL, 'cafes', 'filtrado', '200ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.856Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c06', 'Café com Leite', 'O clássico brasileiro. Café coado fresquinho com leite integral quentinho. Simples, gostoso e reconfortante.', 10, NULL, 'cafes', 'cafe-leite', '250ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.842Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c02', 'Cappuccino Cremoso', 'Espresso encorpado com leite vaporizado e espuma fina e aveludada. Equilíbrio perfeito entre café e cremosidade. Servido quentinho.', 14, NULL, 'cafes', 'cappuccino', '180ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1534778101976-62847782c213?w=600&q=80"}', TRUE, FALSE, FALSE, TRUE, '2026-06-10T22:00:51.830Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c05', 'Cold Brew', 'Café extraído a frio por 12 horas. Sabor suave, levemente adocicado e com baixa acidez. Servido com gelo.', 16, NULL, 'cafes', 'cold-brew', '300ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80"}', TRUE, TRUE, FALSE, FALSE, '2026-06-10T22:00:51.839Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c10', 'Cortado', 'Espresso duplo com uma pequena quantidade de leite vaporizado para suavizar a acidez. Equilibrado e saboroso.', 12, NULL, 'cafes', 'cortado', '120ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1504630083234-14187a9df0f5?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.861Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c01', 'Espresso Tradicional', 'Café espresso clássico, encorpado e aromático. Grãos selecionados, extração perfeita, crema dourada. O começo ideal para qualquer dia.', 8, NULL, 'cafes', 'espresso', '50ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.826Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c08', 'Flat White', 'Espresso duplo com leite vaporizado texturizado. Sabor intenso de café com cremosidade. Favorito dos apreciadores.', 15, NULL, 'cafes', 'flat-white', '200ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.852Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c03', 'Latte Macchiato', 'Leite vaporizado com espuma suave e espresso. Sabor delicado, textura cremosa. Perfeito para a tarde.', 16, NULL, 'cafes', 'latte', '300ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.833Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('c04', 'Mocha Especial', 'Espresso com chocolate belga, leite vaporizado e chantilly artesanal. Uma experiência indulgente de café e chocolate em cada gole.', 18, 22, 'cafes', 'mocha', '300ml', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600&q=80"}', TRUE, FALSE, TRUE, TRUE, '2026-06-10T22:00:51.836Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d03', 'Bolo de Cenoura', 'Clássico bolo de cenoura fofo com cobertura de chocolate brigadeiro. Feito com cenouras frescas todo dia.', 14, NULL, 'doces', 'bolo', '120g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.869Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d05', 'Brownie de Chocolate', 'Brownie intenso de chocolate belga com nozes tostadas. Denso, úmido e fudgy. Servido morno.', 14, NULL, 'doces', 'brownie', '100g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.878Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d04', 'Cheesecake de Morango', 'Base de biscoito amanteigado, recheio cremoso de cream cheese e calda fresca de morango. Sofisticado.', 22, NULL, 'doces', 'cheesecake', '160g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600&q=80"}', TRUE, TRUE, FALSE, TRUE, '2026-06-10T22:00:51.875Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d06', 'Cinnamon Roll', 'Pão doce artesanal enrolado com canela e açúcar mascavo, coberto com glacê de baunilha. Perfumado e viciante.', 16, 20, 'doces', 'roll', '150g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1583338917451-face2751d8d5?w=600&q=80"}', TRUE, TRUE, TRUE, FALSE, '2026-06-10T22:00:51.882Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d08', 'Cookie de Chocolate', 'Cookie americano crocante por fora e macio por dentro com gotas de chocolate meio amargo. Assado na hora.', 8, NULL, 'doces', 'cookie', '80g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.890Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d01', 'Croissant de Manteiga', 'Croissant folhado artesanal com manteiga francesa. Crocante por fora, macio por dentro. Assado diariamente.', 12, NULL, 'doces', 'croissant', '100g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1549903072-7e6e0bedb7fb?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.864Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d02', 'Torta de Limão', 'Massa amanteigada crocante com creme de limão siciliano e merengue tostado na hora. Irresistível.', 18, 22, 'doces', 'torta', '150g', NULL, NULL, NULL, '{"https://media.istockphoto.com/id/1397852188/photo/lemon-tart-topped-with-citrus-slices-and-zest-on-white-table-background-top-view.jpg?s=612x612&w=0&k=20&c=Qjj5klmDD9-Hb9WKlO98XvKO9cMRueDAYhDnVciq_pY="}', TRUE, FALSE, TRUE, TRUE, '2026-06-10T22:00:51.866Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('d07', 'Torta de Maçã', 'Torta americana com maçãs caramelizadas, canela e massa folhada crocante. Servida quentinha.', 18, NULL, 'doces', 'torta', '150g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1568571780765-9276ac8b75a2?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.885Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('s03', 'Croissant de Presunto e Queijo', 'Croissant folhado recheado com presunto cozido e queijo prato derretido. Gratinado na hora.', 18, 22, 'salgados', 'croissant', '150g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80"}', TRUE, FALSE, TRUE, FALSE, '2026-06-10T22:00:51.902Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('s06', 'Empada de Frango', 'Empada artesanal com massa crocante e recheio de frango com catupiry e azeitonas. Assada fresquinha.', 12, NULL, 'salgados', 'empada', '120g', NULL, NULL, NULL, '{"https://www.savorysimple.net/wp-content/uploads/2014/04/web-Meat-and-Mushroom-Hand-Pies-008.jpg"}', TRUE, FALSE, FALSE, TRUE, '2026-06-10T22:00:51.913Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('s01', 'Pão de Queijo', 'Pão de queijo mineiro tradicional com polvilho azedo e queijo meia-cura. Crocante por fora e puxento por dentro.', 8, NULL, 'salgados', 'pao-queijo', '80g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80"}', TRUE, FALSE, FALSE, TRUE, '2026-06-10T22:00:51.894Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('s02', 'Quiche de Alho-Poró', 'Quiche francesa com massa amanteigada, recheio de alho-poró e queijo gruyère. Elegante e sofisticada.', 18, NULL, 'salgados', 'quiche', '200g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.897Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('s04', 'Sanduíche Natural de Frango', 'Pão integral com frango desfiado temperado, cream cheese, tomate e alface frescos. Leve e saboroso.', 22, NULL, 'salgados', 'sanduiche', '250g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80"}', TRUE, FALSE, FALSE, FALSE, '2026-06-10T22:00:51.905Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('s07', 'Tábua de Frios', 'Queijos artesanais, frios especiais, frutas frescas, geleias e torradinhas. Perfeita para compartilhar.', 48, NULL, 'salgados', 'tabua', '400g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1543353071-873f17a7a088?w=600&q=80"}', TRUE, TRUE, FALSE, FALSE, '2026-06-10T22:00:51.919Z');
INSERT INTO products (id, name, description, price, original_price, category, subcategory, volume, region, grape, country, images, in_stock, is_new, is_sale, featured, updated_at) VALUES ('s05', 'Wrap de Frango Grelhado', 'Tortilla integral com frango grelhado, mix de folhas, tomate cereja, cream cheese de ervas e molho especial.', 24, NULL, 'salgados', 'wrap', '280g', NULL, NULL, NULL, '{"https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80"}', TRUE, TRUE, FALSE, FALSE, '2026-06-10T22:00:51.911Z');

COMMIT;
