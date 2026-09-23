-- MySQL dump 10.13  Distrib 8.0.44, for macos12.7 (arm64)
--
-- Host: localhost    Database: shivaan
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` VALUES (1,'usr_0d9d37a1f43f366f','prod_02','L',1,'2026-09-22 07:20:49');
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `product_media`
--

LOCK TABLES `product_media` WRITE;
/*!40000 ALTER TABLE `product_media` DISABLE KEYS */;
INSERT INTO `product_media` VALUES (1,'prod_02','/assets/menswear-sherwani.jpg'),(2,'prod_02','/assets/menswear.png'),(3,'prod_02','/assets/menswear-bandhgala.jpg'),(4,'prod_03','/assets/menswear-tuxedo.jpg'),(5,'prod_03','/assets/menswear.png'),(6,'prod_03','/assets/menswear-bandhgala.jpg'),(7,'prod_01','/assets/menswear-sherwani.jpg'),(8,'prod_01','/assets/menswear-tuxedo.jpg'),(9,'prod_01','/assets/menswear.png');
/*!40000 ALTER TABLE `product_media` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `product_variants`
--

LOCK TABLES `product_variants` WRITE;
/*!40000 ALTER TABLE `product_variants` DISABLE KEYS */;
INSERT INTO `product_variants` VALUES (1,'prod_01','MtoM (Bespoke)',10),(2,'prod_01','Medium (38)',10),(3,'prod_01','Large (40)',10),(4,'prod_02','MtoM (Bespoke)',10),(5,'prod_02','Medium (38)',10),(6,'prod_02','Large (40)',10),(7,'prod_03','MtoM (Bespoke)',10),(8,'prod_03','Medium (38)',10);
/*!40000 ALTER TABLE `product_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES ('prod_01','architectural-velvet-bandhgala','Architectural Velvet Bandhgala','Structured shoulders, sharp heritage lines. Handcrafted cut beads layered organically over deep midnight velvet.','INR 2,85,000','/assets/menswear-bandhgala.jpg','Bandhgala','2026-09-20 07:57:42'),('prod_02','origami-drape-tuxedo','Origami Drape Tuxedo','Avant-garde Italian wool sculpted securely, creating an illusion of fluid structure native to Gaurav Gupta DNA.','INR 3,15,000','/assets/menswear-tuxedo.jpg','Tuxedo','2026-09-20 07:57:42'),('prod_03','crystal-embellished-sherwani','Crystal-Embellished Sherwani','Intense metallic threadwork dripping in 14k gold zardozi. The apex of regal majesty.','INR 4,50,000','/assets/menswear-sherwani.jpg','Sherwani','2026-09-20 07:57:42');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `promo_codes`
--

LOCK TABLES `promo_codes` WRITE;
/*!40000 ALTER TABLE `promo_codes` DISABLE KEYS */;
INSERT INTO `promo_codes` VALUES (1,'LMAO2026',20,1,'2026-09-20 12:17:12');
/*!40000 ALTER TABLE `promo_codes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `referrals`
--

LOCK TABLES `referrals` WRITE;
/*!40000 ALTER TABLE `referrals` DISABLE KEYS */;
/*!40000 ALTER TABLE `referrals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `returns`
--

LOCK TABLES `returns` WRITE;
/*!40000 ALTER TABLE `returns` DISABLE KEYS */;
/*!40000 ALTER TABLE `returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('112541740494919543162','Kushagra Gupta','kush.business.18@gmail.com','https://lh3.googleusercontent.com/a/ACg8ocIvJ6Mqv0mcdv0LaCOanenZFvzWcHjNSe0ZfH6I22OkwqGj7IpR=s96-c','2026-09-22 04:54:36','9424395611','[{\"fName\":\"Kushagra\",\"lName\":\"Gupta\",\"address1\":\"H no. 56/57 Vatsala Hills Gate No.1, Sainik Society, Shakti Nagar, Jabalpur, 482001, M.P.\",\"apt\":\"\",\"city\":\"Jabalpur\",\"state\":\"Madhya Pradesh\",\"zip\":\"482001\",\"phone\":\"9424395611\"}]',NULL,NULL,NULL,1),('usr_0d9d37a1f43f366f','Vijay Gupta','kushagragupta733@gmail.com',NULL,'2026-09-22 05:56:52',NULL,NULL,'05f4cfba22ccef7fde47e4e900edc6a7:1d5588f6c54d5701663260b823199032e17c837b908fe9070575a5793fcf8e4083496bab431ad5d397114dfdf2147b3fc46a7222b729178328a1300af2792c3b',NULL,NULL,1);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `wishlists`
--

LOCK TABLES `wishlists` WRITE;
/*!40000 ALTER TABLE `wishlists` DISABLE KEYS */;
INSERT INTO `wishlists` VALUES (1,'112541740494919543162','prod_01','2026-09-22 04:59:55'),(2,'112541740494919543162','prod_03','2026-09-22 11:09:35');
/*!40000 ALTER TABLE `wishlists` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-09-23 10:11:09
