-- -------------------------------------------------------------
-- Hostinger MySQL Push Script (Generated automatically)
-- Execute this entirely inside your Hostinger PhpMyAdmin SQL Tab
-- -------------------------------------------------------------

-- 1. Upgrade the Products edge-node
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE;

-- 2. Inject the New Nested Categories Grid natively 
-- (Uses INSERT IGNORE so it won't crash if they already exist from previous tests)

INSERT IGNORE INTO categories (id, name, slug) VALUES 
('cat_western', 'Western', 'western'),
('cat_ethnic', 'Ethnic', 'ethnic');

INSERT IGNORE INTO categories (id, parent_id, name, slug) VALUES 
('cat_suits_w', 'cat_western', 'Suits', 'suits'),
('cat_blazers_w', 'cat_western', 'Blazers', 'blazers'),
('cat_shirts_w', 'cat_western', 'Shirts', 'shirts'),
('cat_pants_w', 'cat_western', 'Pants', 'pants'),
('cat_sherwani_e', 'cat_ethnic', 'Sherwani', 'sherwani'),
('cat_jodhpuri_e', 'cat_ethnic', 'Jodhpuri', 'jodhpuri'),
('cat_kurta_e', 'cat_ethnic', 'Kurta Paizama', 'kurta-paizama');

-- 3. Cleanup anomaly (Run this to lock-in the rogue Suits category from earlier)
UPDATE categories SET id = 'cat_suits_w', parent_id = 'cat_western' WHERE name = 'Suits' AND slug = 'suits';
