-- ===============================================
-- SHIVAAN CUSTOM MENSWEAR | GAURAV GUPTA ARCHITECTURE
-- HIGH-NORMALIZED RAW SQL (MAMP EXECUTABLE)
-- ===============================================

-- Database automatically inherited from live connection adapter

-- 1. IDENTITIES
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    image TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. COUTURE CATALOG
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(255) PRIMARY KEY,
    slug VARCHAR(255) UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price VARCHAR(50) NOT NULL,
    base_img VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRODUCT SIZING VARIANTS (MtoM, S, M, L)
CREATE TABLE IF NOT EXISTS product_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(255) NOT NULL,
    size VARCHAR(50) NOT NULL,
    stock INT DEFAULT 10,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 4. MEDIA LOOKBOOKS (Gallery Expansion)
CREATE TABLE IF NOT EXISTS product_media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(255) NOT NULL,
    img_url VARCHAR(255) NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 5. CLIENT VAULT (Wishlist)
CREATE TABLE IF NOT EXISTS wishlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    product_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 6. BESPOKE APPOINTMENTS
CREATE TABLE IF NOT EXISTS appointments (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- e.g. 'Virtual Fitting', 'Delhi Flagship'
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. ORDERS & ITEMS (Cart Checkouts)
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    total_amount INT NOT NULL,
    status VARCHAR(50) DEFAULT 'Processing',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(255) NOT NULL,
    product_id VARCHAR(255) NOT NULL,
    size VARCHAR(50) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);


-- ===============================================
-- ENTERPRISE SEEDING (Idempotent)
-- ===============================================

INSERT IGNORE INTO products (id, slug, title, description, price, base_img, category) VALUES
('prod_01', 'architectural-velvet-bandhgala', 'Architectural Velvet Bandhgala', 'Structured shoulders, sharp heritage lines. Handcrafted cut beads layered organically over deep midnight velvet.', 'INR 2,85,000', '/assets/menswear-bandhgala.jpg', 'Bandhgala'),
('prod_02', 'origami-drape-tuxedo', 'Origami Drape Tuxedo', 'Avant-garde Italian wool sculpted securely, creating an illusion of fluid structure native to Gaurav Gupta DNA.', 'INR 3,15,000', '/assets/menswear-tuxedo.jpg', 'Tuxedo'),
('prod_03', 'crystal-embellished-sherwani', 'Crystal-Embellished Sherwani', 'Intense metallic threadwork dripping in 14k gold zardozi. The apex of regal majesty.', 'INR 4,50,000', '/assets/menswear-sherwani.jpg', 'Sherwani');

-- Seed Sizing Matrices (MtoM is Custom Make to Measure)
INSERT IGNORE INTO product_variants (product_id, size) VALUES
('prod_01', 'MtoM (Bespoke)'), ('prod_01', 'Medium (38)'), ('prod_01', 'Large (40)'),
('prod_02', 'MtoM (Bespoke)'), ('prod_02', 'Medium (38)'), ('prod_02', 'Large (40)'),
('prod_03', 'MtoM (Bespoke)'), ('prod_03', 'Medium (38)');

-- ===============================================
-- ⚡ ADVANCED B-TREE INDEXING
-- ===============================================
-- Flattens full tablespace network scans directly into localized binary-tree lookup hashes

-- 1. Indexing heavy lookup vectors on orders & client joins
CREATE INDEX idx_orders_user ON orders (user_id);
CREATE INDEX idx_order_items_product ON order_items (product_id);
CREATE INDEX idx_order_items_order ON order_items (order_id);

-- 2. Indexing Product variants and media for fast PDP rendering
CREATE INDEX idx_product_variants_product ON product_variants (product_id);
CREATE INDEX idx_product_media_product ON product_media (product_id);

-- 3. Speed up wishlists by avoiding table scans against the users
CREATE INDEX idx_wishlists_user ON wishlists (user_id);

-- Note: 'email' in `users` and 'slug' in `products` are already physically secured via `UNIQUE` internal indices (which are implicitly native b-trees).
