/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: appointments
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `appointments` (
  `id` varchar(255) NOT NULL,
  `user_id` varchar(255) NOT NULL,
  `type` varchar(100) NOT NULL,
  `status` varchar(50) DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: cart_items
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` varchar(255) NOT NULL,
  `product_id` varchar(255) NOT NULL,
  `size` varchar(50) NOT NULL,
  `quantity` int DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`, `product_id`, `size`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 50 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: categories
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `categories` (
  `id` varchar(255) NOT NULL,
  `parent_id` varchar(255) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `size_chart_template_id` varchar(255) DEFAULT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `parent_id` (`parent_id`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE
  SET
  NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: cms_blocks
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `cms_blocks` (
  `id` varchar(64) NOT NULL,
  `type` enum(
  'ANNOUNCEMENT',
  'HERO_VIDEO',
  'COUNTDOWN',
  'GRID',
  'TEXT'
  ) NOT NULL,
  `title` varchar(255) NOT NULL,
  `payload` json NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `sort_order` int NOT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: cms_navigation
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `cms_navigation` (
  `id` varchar(64) NOT NULL,
  `label` varchar(255) NOT NULL,
  `url` varchar(512) NOT NULL,
  `position` enum('HEADER', 'FOOTER') NOT NULL,
  `sort_order` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: collections
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `collections` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `launch_date` datetime DEFAULT NULL,
  `end_date` datetime DEFAULT NULL,
  `status` enum('active', 'inactive', 'scheduled') DEFAULT 'active',
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: order_items
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` varchar(255) NOT NULL,
  `product_id` varchar(255) NOT NULL,
  `size` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 64 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: orders
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `orders` (
  `id` varchar(255) NOT NULL,
  `user_id` varchar(255) NOT NULL,
  `total_amount` int NOT NULL,
  `status` varchar(50) DEFAULT 'Processing',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: product_media
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `product_media` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` varchar(255) NOT NULL,
  `img_url` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_media_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 18 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: product_variants
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `product_variants` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` varchar(255) NOT NULL,
  `size` varchar(50) NOT NULL,
  `stock` int DEFAULT '10',
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 24 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: products
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `products` (
  `id` varchar(255) NOT NULL,
  `sku` varchar(100) DEFAULT NULL,
  `slug` varchar(255) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `price` varchar(50) NOT NULL,
  `base_img` varchar(255) NOT NULL,
  `category` varchar(255) NOT NULL,
  `tags` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_archived` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `sku` (`sku`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: promo_codes
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `promo_codes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `discount_percentage` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE = InnoDB AUTO_INCREMENT = 2 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: promotions
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `promotions` (
  `id` varchar(255) NOT NULL,
  `code` varchar(50) NOT NULL,
  `discount_type` enum('percentage', 'fixed', 'free_shipping') NOT NULL,
  `discount_value` decimal(10, 2) NOT NULL,
  `min_cart_value` decimal(10, 2) DEFAULT '0.00',
  `usage_limit` int DEFAULT NULL,
  `times_used` int DEFAULT '0',
  `start_date` datetime DEFAULT NULL,
  `expiry_date` datetime DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: referrals
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `referrals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `referrer_email` varchar(255) NOT NULL,
  `referred_email` varchar(255) NOT NULL,
  `status` varchar(50) DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: return_requests
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `return_requests` (
  `id` varchar(255) NOT NULL,
  `order_id` varchar(255) NOT NULL,
  `variant_id` varchar(255) NOT NULL,
  `reason` enum(
  'wrong_size',
  'damaged',
  'not_as_described',
  'other'
  ) DEFAULT NULL,
  `status` enum(
  'requested',
  'approved',
  'rejected',
  'received',
  'qc_failed',
  'refunded',
  'exchanged'
  ) DEFAULT 'requested',
  `resolution` enum('refund', 'store_credit', 'exchange') DEFAULT NULL,
  `admin_notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `return_requests_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: returns
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `returns` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` varchar(255) NOT NULL,
  `order_id` varchar(255) NOT NULL,
  `reason` text NOT NULL,
  `status` varchar(50) DEFAULT 'Reviewing Request',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `returns_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `returns_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: staff_roles
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `staff_roles` (
  `id` varchar(255) NOT NULL,
  `role_name` varchar(100) NOT NULL,
  `permissions` json DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_name` (`role_name`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: staff_users
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `staff_users` (
  `id` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role_id` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `status` enum('active', 'suspended') DEFAULT 'active',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`),
  CONSTRAINT `staff_users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `staff_roles` (`id`) ON DELETE
  SET
  NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: users
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `users` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `image` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `phone` varchar(50) DEFAULT NULL,
  `address` text,
  `password` varchar(255) DEFAULT NULL,
  `otp_code` varchar(10) DEFAULT NULL,
  `otp_expiry` datetime DEFAULT NULL,
  `email_verified` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# SCHEMA DUMP FOR TABLE: wishlists
# ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `wishlists` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` varchar(255) NOT NULL,
  `product_id` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`, `product_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `wishlists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `wishlists_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 4 DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci;

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: appointments
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: cart_items
# ------------------------------------------------------------

INSERT INTO
  `cart_items` (
    `id`,
    `user_id`,
    `product_id`,
    `size`,
    `quantity`,
    `created_at`
  )
VALUES
  (
    38,
    'usr_0d9d37a1f43f366f',
    'prod_02',
    '2XL',
    1,
    '2026-09-24 09:03:59'
  );

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: categories
# ------------------------------------------------------------

INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  (
    'cat_blazers_w',
    'cat_western',
    'Blazers',
    'blazers',
    NULL,
    0
  );
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  ('cat_ethnic', NULL, 'Ethnic', 'ethnic', NULL, 0);
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  (
    'cat_jodhpuri_e',
    'cat_ethnic',
    'Jodhpuri',
    'jodhpuri',
    NULL,
    0
  );
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  (
    'cat_kurta_e',
    'cat_ethnic',
    'Kurta Paizama',
    'kurta-paizama',
    NULL,
    0
  );
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  (
    'cat_pants_w',
    'cat_western',
    'Pants',
    'pants',
    NULL,
    0
  );
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  (
    'cat_sherwani_e',
    'cat_ethnic',
    'Sherwani',
    'sherwani',
    NULL,
    0
  );
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  (
    'cat_shirts_w',
    'cat_western',
    'Shirts',
    'shirts',
    NULL,
    0
  );
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  (
    'cat_suits_w',
    'cat_western',
    'Suits',
    'suits',
    NULL,
    0
  );
INSERT INTO
  `categories` (
    `id`,
    `parent_id`,
    `name`,
    `slug`,
    `size_chart_template_id`,
    `sort_order`
  )
VALUES
  ('cat_western', NULL, 'Western', 'western', NULL, 0);

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: cms_blocks
# ------------------------------------------------------------

INSERT INTO
  `cms_blocks` (
    `id`,
    `type`,
    `title`,
    `payload`,
    `is_active`,
    `sort_order`,
    `updated_at`
  )
VALUES
  (
    'blk_1',
    'ANNOUNCEMENT',
    'Announcement Bar',
    '{\"text\": \"Free shipping on all bespoke suiting within India\"}',
    1,
    10,
    '2026-09-24 11:41:28'
  );
INSERT INTO
  `cms_blocks` (
    `id`,
    `type`,
    `title`,
    `payload`,
    `is_active`,
    `sort_order`,
    `updated_at`
  )
VALUES
  (
    'blk_2',
    'HERO_VIDEO',
    'Hero Banner Array',
    '{\"slides\": 3, \"video_active\": true}',
    1,
    20,
    '2026-09-24 11:41:28'
  );
INSERT INTO
  `cms_blocks` (
    `id`,
    `type`,
    `title`,
    `payload`,
    `is_active`,
    `sort_order`,
    `updated_at`
  )
VALUES
  (
    'blk_3',
    'COUNTDOWN',
    'Flash Sale Countdown Timer',
    '{\"countdown_ms\": 51730000, \"linked_collection\": \"Spring-26\"}',
    1,
    30,
    '2026-09-24 11:41:28'
  );
INSERT INTO
  `cms_blocks` (
    `id`,
    `type`,
    `title`,
    `payload`,
    `is_active`,
    `sort_order`,
    `updated_at`
  )
VALUES
  (
    'blk_4',
    'GRID',
    'New Arrivals Grid',
    '{\"columns\": 4}',
    0,
    40,
    '2026-09-24 11:41:28'
  );

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: cms_navigation
# ------------------------------------------------------------

INSERT INTO
  `cms_navigation` (
    `id`,
    `label`,
    `url`,
    `position`,
    `sort_order`,
    `is_active`
  )
VALUES
  (
    'nav_1',
    'BESPOKE SUITS',
    '/catalog?category=Bespoke',
    'HEADER',
    10,
    1
  );
INSERT INTO
  `cms_navigation` (
    `id`,
    `label`,
    `url`,
    `position`,
    `sort_order`,
    `is_active`
  )
VALUES
  (
    'nav_2',
    'SHERWANIS',
    '/catalog?category=Sherwani',
    'HEADER',
    20,
    1
  );
INSERT INTO
  `cms_navigation` (
    `id`,
    `label`,
    `url`,
    `position`,
    `sort_order`,
    `is_active`
  )
VALUES
  (
    'nav_3',
    'TUXEDOS',
    '/catalog?category=Tuxedo',
    'HEADER',
    30,
    1
  );
INSERT INTO
  `cms_navigation` (
    `id`,
    `label`,
    `url`,
    `position`,
    `sort_order`,
    `is_active`
  )
VALUES
  (
    'nav_4',
    'BANDHGALAS',
    '/catalog?category=Bandhgala',
    'HEADER',
    40,
    1
  );

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: collections
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: order_items
# ------------------------------------------------------------

INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (51, 'ORD-JB0E0TZY', 'prod_01', 'CUSTOM');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (52, 'ORD-3MF4XTFA', 'prod_01', 'CUSTOM');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (53, 'ORD-1OJAM2WR', 'prod_01', 'XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (54, 'ORD-2SVUMPHQ', 'prod_01', 'XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (55, 'ORD-8KHAUUK6', 'prod_02', '2XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (56, 'ORD-XDAU40R5', 'prod_01', '3XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (57, 'ORD-EC7PT1YX', 'prod_d7007d736b3b', '3XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (58, 'ORD-WHHUSDV4', 'prod_d7007d736b3b', '3XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (59, 'ORD-AEFD79SN', 'prod_01', '2XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (60, 'ORD-Z5973NR1', 'prod_01', '2XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (61, 'ORD-FN525IGF', 'prod_d7007d736b3b', 'XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (62, 'ORD-U2SP9ZO5', 'prod_d7007d736b3b', 'XL');
INSERT INTO
  `order_items` (`id`, `order_id`, `product_id`, `size`)
VALUES
  (63, 'ORD-U2SP9ZO5', 'prod_a8c4c69b58a1', 'L');

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: orders
# ------------------------------------------------------------

INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-1OJAM2WR',
    '112541740494919543162',
    285000,
    'Processing',
    '2026-09-23 11:51:55'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-2SVUMPHQ',
    '112541740494919543162',
    285000,
    'Paid',
    '2026-09-23 14:50:15'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-3MF4XTFA',
    '112541740494919543162',
    285000,
    'Processing',
    '2026-09-23 11:40:56'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-8KHAUUK6',
    '112541740494919543162',
    315000,
    'Pending Payment',
    '2026-09-24 01:32:33'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-AEFD79SN',
    '112541740494919543162',
    4500,
    'Pending Payment',
    '2026-09-24 16:52:29'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-EC7PT1YX',
    '112541740494919543162',
    20,
    'Pending Payment',
    '2026-09-24 14:01:37'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-FN525IGF',
    '112541740494919543162',
    20000,
    'Pending Payment',
    '2026-09-24 16:53:51'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-JB0E0TZY',
    '112541740494919543162',
    285000,
    'Processing',
    '2026-09-23 11:39:35'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-U2SP9ZO5',
    '112541740494919543162',
    23500,
    'Pending Payment',
    '2026-09-24 17:26:38'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-WHHUSDV4',
    '112541740494919543162',
    20000,
    'Pending Payment',
    '2026-09-24 15:22:17'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-XDAU40R5',
    '112541740494919543162',
    285000,
    'Pending Payment',
    '2026-09-24 09:49:52'
  );
INSERT INTO
  `orders` (
    `id`,
    `user_id`,
    `total_amount`,
    `status`,
    `created_at`
  )
VALUES
  (
    'ORD-Z5973NR1',
    '112541740494919543162',
    4500,
    'Pending Payment',
    '2026-09-24 16:52:44'
  );

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: product_media
# ------------------------------------------------------------

INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (1, 'prod_02', '/assets/menswear-sherwani.jpg');
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (2, 'prod_02', '/assets/menswear.png');
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (3, 'prod_02', '/assets/menswear-bandhgala.jpg');
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (4, 'prod_03', '/assets/menswear-tuxedo.jpg');
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (5, 'prod_03', '/assets/menswear.png');
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (6, 'prod_03', '/assets/menswear-bandhgala.jpg');
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (14, 'prod_01', '/uploads/d78b7013_758A2735.JPG');
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (
    15,
    'prod_d7007d736b3b',
    '/uploads/4f5185db_758A2719.JPG'
  );
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (
    16,
    'prod_a8c4c69b58a1',
    '/uploads/9ae09b1c_758A2751.JPG'
  );
INSERT INTO
  `product_media` (`id`, `product_id`, `img_url`)
VALUES
  (
    17,
    'prod_a8c4c69b58a1',
    '/uploads/3b8ff1c2_758A2758.JPG'
  );

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: product_variants
# ------------------------------------------------------------

INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (4, 'prod_02', 'MtoM (Bespoke)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (5, 'prod_02', 'Medium (38)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (6, 'prod_02', 'Large (40)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (7, 'prod_03', 'MtoM (Bespoke)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (8, 'prod_03', 'Medium (38)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (18, 'prod_01', 'MtoM (Bespoke)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (19, 'prod_01', 'Medium (38)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (20, 'prod_01', 'Large (40)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (21, 'prod_d7007d736b3b', 'MtoM (Bespoke)', 10);
INSERT INTO
  `product_variants` (`id`, `product_id`, `size`, `stock`)
VALUES
  (23, 'prod_a8c4c69b58a1', 'MtoM (Bespoke)', 10);

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: products
# ------------------------------------------------------------

INSERT INTO
  `products` (
    `id`,
    `sku`,
    `slug`,
    `title`,
    `description`,
    `price`,
    `base_img`,
    `category`,
    `tags`,
    `created_at`,
    `is_archived`
  )
VALUES
  (
    'prod_01',
    'SHV-BAN-7295',
    'architectural-velvet-bandhgala',
    'Green Kurta',
    'Structured shoulders, sharp heritage lines. Handcrafted cut beads layered organically over deep midnight velvet.',
    'INR 4,500/-',
    '/uploads/1083c488_758A2742.JPG',
    'Jodhpuri',
    '[\"kurta\"]',
    '2026-09-20 13:27:42',
    0
  );
INSERT INTO
  `products` (
    `id`,
    `sku`,
    `slug`,
    `title`,
    `description`,
    `price`,
    `base_img`,
    `category`,
    `tags`,
    `created_at`,
    `is_archived`
  )
VALUES
  (
    'prod_02',
    'SHV-TUX-3893',
    'origami-drape-tuxedo',
    'Origami Drape Tuxedo',
    'Avant-garde Italian wool sculpted securely, creating an illusion of fluid structure native to Gaurav Gupta DNA.',
    'INR 3,15,000',
    '/assets/menswear-tuxedo.jpg',
    'Suits',
    '[]',
    '2026-09-20 13:27:42',
    0
  );
INSERT INTO
  `products` (
    `id`,
    `sku`,
    `slug`,
    `title`,
    `description`,
    `price`,
    `base_img`,
    `category`,
    `tags`,
    `created_at`,
    `is_archived`
  )
VALUES
  (
    'prod_03',
    'SHV-SHE-1158',
    'crystal-embellished-sherwani',
    'Crystal-Embellished Sherwani',
    'Intense metallic threadwork dripping in 14k gold zardozi. The apex of regal majesty.',
    'INR 4,50,000',
    '/assets/menswear-sherwani.jpg',
    'Sherwani',
    '[]',
    '2026-09-20 13:27:42',
    0
  );
INSERT INTO
  `products` (
    `id`,
    `sku`,
    `slug`,
    `title`,
    `description`,
    `price`,
    `base_img`,
    `category`,
    `tags`,
    `created_at`,
    `is_archived`
  )
VALUES
  (
    'prod_a8c4c69b58a1',
    'SHV-KUR-7903',
    'white-kurta-53960b',
    'white kurta',
    'this is a test product',
    '₹3,500/-',
    '/uploads/9aae0665_758A2749.JPG',
    'Kurta Paizama',
    '[\"kurta\"]',
    '2026-09-24 17:24:48',
    0
  );
INSERT INTO
  `products` (
    `id`,
    `sku`,
    `slug`,
    `title`,
    `description`,
    `price`,
    `base_img`,
    `category`,
    `tags`,
    `created_at`,
    `is_archived`
  )
VALUES
  (
    'prod_d7007d736b3b',
    'SHV-SUI-5742',
    'kushagra-gupta-0809cb',
    'Brown Kurta',
    'this is a test',
    'INR 20000',
    '/uploads/d4ad5659_758A2727.JPG',
    'Kurta Paizama',
    '[\"kurta\", \"wedding\", \"shoot\"]',
    '2026-09-24 14:00:57',
    0
  );

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: promo_codes
# ------------------------------------------------------------

INSERT INTO
  `promo_codes` (
    `id`,
    `code`,
    `discount_percentage`,
    `is_active`,
    `created_at`
  )
VALUES
  (1, 'LMAO2026', 20, 1, '2026-09-20 17:47:12');

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: promotions
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: referrals
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: return_requests
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: returns
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: staff_roles
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: staff_users
# ------------------------------------------------------------


# ------------------------------------------------------------
# DATA DUMP FOR TABLE: users
# ------------------------------------------------------------

INSERT INTO
  `users` (
    `id`,
    `name`,
    `email`,
    `image`,
    `created_at`,
    `phone`,
    `address`,
    `password`,
    `otp_code`,
    `otp_expiry`,
    `email_verified`
  )
VALUES
  (
    '112541740494919543162',
    'Kushagra Gupta',
    'kush.business.18@gmail.com',
    'https://lh3.googleusercontent.com/a/ACg8ocIvJ6Mqv0mcdv0LaCOanenZFvzWcHjNSe0ZfH6I22OkwqGj7IpR=s96-c',
    '2026-09-22 10:24:36',
    '9424395611',
    '[{\"fName\":\"Kushagra\",\"lName\":\"Gupta\",\"address1\":\"H no. 56/57 Vatsala Hills Gate No.1, Sainik Society, Shakti Nagar, Jabalpur, 482001, M.P.\",\"apt\":\"\",\"city\":\"Jabalpur\",\"state\":\"Madhya Pradesh\",\"zip\":\"482001\",\"phone\":\"9424395611\"}]',
    NULL,
    NULL,
    NULL,
    1
  );
INSERT INTO
  `users` (
    `id`,
    `name`,
    `email`,
    `image`,
    `created_at`,
    `phone`,
    `address`,
    `password`,
    `otp_code`,
    `otp_expiry`,
    `email_verified`
  )
VALUES
  (
    'usr_0d9d37a1f43f366f',
    'Vijay Gupta',
    'kushagragupta733@gmail.com',
    NULL,
    '2026-09-22 11:26:52',
    NULL,
    NULL,
    '05f4cfba22ccef7fde47e4e900edc6a7:1d5588f6c54d5701663260b823199032e17c837b908fe9070575a5793fcf8e4083496bab431ad5d397114dfdf2147b3fc46a7222b729178328a1300af2792c3b',
    NULL,
    NULL,
    1
  );

# ------------------------------------------------------------
# DATA DUMP FOR TABLE: wishlists
# ------------------------------------------------------------

INSERT INTO
  `wishlists` (`id`, `user_id`, `product_id`, `created_at`)
VALUES
  (
    1,
    '112541740494919543162',
    'prod_01',
    '2026-09-22 10:29:55'
  );
INSERT INTO
  `wishlists` (`id`, `user_id`, `product_id`, `created_at`)
VALUES
  (
    2,
    '112541740494919543162',
    'prod_03',
    '2026-09-22 16:39:35'
  );

/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
