-- Create SiPilah Database Schema

CREATE DATABASE IF NOT EXISTS `sipilah`;
USE `sipilah`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `level` INT DEFAULT 1,
  `points` INT DEFAULT 0,
  `accuracy` DECIMAL(5,2) DEFAULT 100.00,
  `co2_saved` DECIMAL(10,2) DEFAULT 0.00,
  `trees_saved` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Scan History Table
CREATE TABLE IF NOT EXISTS `scan_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `item_name` VARCHAR(100) NOT NULL,
  `category` ENUM('Organic', 'Recyclable', 'Non-Recyclable', 'Hazardous') NOT NULL,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `points_earned` INT DEFAULT 0,
  `status` ENUM('Correct', 'Incorrect') DEFAULT 'Correct',
  `scanned_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Facilities Table (Nearby Recycling Centers/Waste Banks in Yogyakarta)
CREATE TABLE IF NOT EXISTS `facilities` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `category` ENUM('Recycling', 'Waste Bank', 'Hazardous', 'Compost') NOT NULL,
  `latitude` DECIMAL(10,8) NOT NULL,
  `longitude` DECIMAL(11,8) NOT NULL,
  `address` TEXT NOT NULL,
  `open_hour` TIME DEFAULT '08:00:00',
  `close_hour` TIME DEFAULT '16:00:00',
  `rating` DECIMAL(3,2) DEFAULT 4.50,
  `accepted_waste_types` VARCHAR(255) NOT NULL, -- comma separated, e.g. "Paper, Plastic, Metal, Glass"
  `phone` VARCHAR(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Collection Schedules Table
CREATE TABLE IF NOT EXISTS `schedules` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `waste_type` ENUM('Organic', 'Recyclable', 'Non-Recyclable', 'Hazardous') NOT NULL,
  `start_time` TIME DEFAULT '07:00:00',
  `end_time` TIME DEFAULT '10:00:00',
  `days` VARCHAR(100) NOT NULL -- comma separated, e.g. "Monday, Wednesday, Friday"
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Rewards Table
CREATE TABLE IF NOT EXISTS `rewards` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(150) NOT NULL,
  `category` VARCHAR(50) NOT NULL, -- e.g. "Voucher", "Tree", "Goods", "Event", "Membership"
  `points_required` INT NOT NULL,
  `status` ENUM('Available', 'Coming Soon') DEFAULT 'Available',
  `image_url` VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Redemptions Table
CREATE TABLE IF NOT EXISTS `redemptions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `reward_id` INT NOT NULL,
  `redeemed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`reward_id`) REFERENCES `rewards` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Badges Table
CREATE TABLE IF NOT EXISTS `badges` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `icon` VARCHAR(100) NOT NULL, -- icon key identifier, e.g. "Shield", "Award" etc.
  `description` VARCHAR(255) NOT NULL,
  `criteria` VARCHAR(150) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. User Badges Table
CREATE TABLE IF NOT EXISTS `user_badges` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `badge_id` INT NOT NULL,
  `earned_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`badge_id`) REFERENCES `badges` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `uniq_user_badge` (`user_id`, `badge_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Articles Table
CREATE TABLE IF NOT EXISTS `articles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `category` VARCHAR(50) NOT NULL, -- e.g. "Composting", "Recycling Guide", "E-Waste", "Zero Waste"
  `summary` TEXT NOT NULL,
  `content` TEXT NOT NULL,
  `read_time` VARCHAR(20) NOT NULL, -- e.g. "5 min read"
  `image_url` VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. Settings Table
CREATE TABLE IF NOT EXISTS `settings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `notifications` TINYINT(1) DEFAULT 1,
  `dark_mode` TINYINT(1) DEFAULT 0,
  `language` VARCHAR(10) DEFAULT 'Indonesian',
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================================================
-- SEED DATA
-- =========================================================================

-- Seed Demo Account
-- NOTE: The demo account below stores the password in plain text by request.
-- This is NOT RECOMMENDED for production environments. To use hashed demo password instead,
-- remove the plain text here or set up the environment to store hashes.
INSERT INTO `users` (`name`, `email`, `password_hash`, `avatar`, `level`, `points`, `accuracy`, `co2_saved`, `trees_saved`) VALUES
('Demo User', 'demo@sipilah.app', 'demo12345', 'https://api.dicebear.com/7.x/adventurer/svg?seed=Demo%20User', 1, 250, 98.50, 12.50, 3);

INSERT INTO `settings` (`user_id`, `notifications`, `dark_mode`, `language`) VALUES
((SELECT `id` FROM `users` WHERE `email` = 'demo@sipilah.app'), 1, 0, 'Indonesian');

-- Seed Badges
INSERT INTO `badges` (`id`, `name`, `icon`, `description`, `criteria`) VALUES
(1, 'First Sort', 'camera', 'Successfully identified your first waste item.', '1 items sorted'),
(2, 'Eco Warrior', 'shield', 'Successfully sorted 10 waste items correctly.', '10 items sorted'),
(3, 'Perfect Week', 'calendar', 'Maintain 100% sorting accuracy for a whole week.', '7 days streak'),
(4, 'Recycling Master', 'recycle', 'Recycle 50 recyclable plastic or paper items.', '50 reciprocal items sorted'),
(5, 'Point Collector', 'award', 'Accumulate a total of 1000 points.', '1000 points earned'),
(6, 'Hazard Hero', 'zap', 'Properly categorized and reported a hazardous waste item.', '1 B3 item sorted'),
(7, 'Green Guardian', 'heart', 'Saved equivalent of 5kg of CO2 emissions.', '5kg CO2 saved'),
(8, 'Century Club', 'star', 'Sorted 100 waste items in total.', '100 items sorted');

-- Seed Facilities (Yogyakarta Area)
INSERT INTO `facilities` (`name`, `category`, `latitude`, `longitude`, `address`, `open_hour`, `close_hour`, `rating`, `accepted_waste_types`, `phone`) VALUES
('Bank Sampah Gemah Ripah Bantul', 'Waste Bank', -7.89370000, 110.33410000, 'Badegan, Bantul, Kec. Bantul, Bantul, Daerah Istimewa Yogyakarta 55711', '08:00:00', '14:00:00', 4.80, 'Plastic, Paper, Metal, Glass', '0812-3456-7890'),
('Yogyakarta E-Waste Drop Point', 'Hazardous', -7.79560000, 110.36950000, 'Jl. Kenari No.56, Muja Muju, Kec. Umbulharjo, Kota Yogyakarta, DIY 55165', '09:00:00', '16:00:00', 4.50, 'Electronics, Batteries, Bulbs, Hazardous', '0274-123456'),
('Pusat Daur Ulang Sleman (PDU)', 'Recycling', -7.72120000, 110.36120000, 'Jl. Magelang KM 10, Sleman, Daerah Istimewa Yogyakarta 55511', '08:00:00', '15:30:00', 4.60, 'Plastic, Metal, Cardboard, Glass', '0821-9876-5432'),
('Pusat Kompos Tani Makmur', 'Compost', -7.82230000, 110.39510000, 'Kec. Kotagede, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55173', '07:30:00', '13:00:00', 4.70, 'Organic, Garden Waste', '0813-1111-2222'),
('Bank Sampah Mulia Asri Depok', 'Waste Bank', -7.77120000, 110.41210000, 'Caturtunggal, Kec. Depok, Kabupaten Sleman, Daerah Istimewa Yogyakarta 55281', '08:00:00', '16:00:00', 4.40, 'Plastic, Cardboard, Paper, Cans', '0877-6655-4433');

-- Seed Schedules
INSERT INTO `schedules` (`waste_type`, `start_time`, `end_time`, `days`) VALUES
('Organic', '06:00:00', '09:00:00', 'Monday, Wednesday, Friday'),
('Recyclable', '07:00:00', '10:00:00', 'Tuesday, Saturday'),
('Non-Recyclable', '06:00:00', '09:00:00', 'Thursday'),
('Hazardous', '08:00:00', '12:00:00', 'Sunday');

-- Seed Rewards
INSERT INTO `rewards` (`title`, `category`, `points_required`, `status`, `image_url`) VALUES
('OVO Voucher Rp 10.000', 'Voucher', 500, 'Available', '/images/rewards/voucher_ovo.png'),
('ShopeePay Voucher Rp 20.000', 'Voucher', 1000, 'Available', '/images/rewards/voucher_shopee.png'),
('Tanam 1 Pohon di Hutan Mangrove', 'Tree', 1500, 'Available', '/images/rewards/plant_tree.png'),
('Tas Belanja SiPilah Reusable Canvas', 'Goods', 800, 'Available', '/images/rewards/reusable_bag.png'),
('Set Sedotan Stainless Steel + Sikat', 'Goods', 600, 'Available', '/images/rewards/sedotan_stainless.png'),
('Partisipasi Beach Cleanup Parangtritis', 'Event', 200, 'Available', '/images/rewards/cleanup_event.png'),
('Fitur Premium Deteksi Spesies Tanaman', 'Membership', 2000, 'Coming Soon', '/images/rewards/premium.png');

-- Seed Articles
INSERT INTO `articles` (`title`, `category`, `summary`, `content`, `read_time`, `image_url`) VALUES
('Composting at Home: Cara Mengolah Sampah Dapur', 'Composting', 'Pelajari petunjuk sederhana untuk mulai membuat pupuk kompos sendiri di rumah menggunakan sisa makanan dan sampah daun organik.', 'Membuat kompos sendiri di rumah adalah salah satu langkah paling efektif untuk mengurangi jumlah sampah organik yang dikirim ke TPA. Mulailah dengan wadah tertutup yang memiliki ventilasi udara. Masukkan sampah cokelat (daun kering, kertas) dan sampah hijau (sisa sayur, kulit buah). Jaga kelembapan campuran dan aduk seminggu sekali untuk memberi oksigen. Dalam waktu 4-8 minggu, sampah organik dapur Anda akan berubah menjadi pupuk kompos kaya nutrisi siap guna untuk menyuburkan tanaman hias atau kebun sayur Anda.', '5 min read', '/images/articles/compost_home.jpg'),
('Panduan Identifikasi Simbol Plastik (1-7)', 'Recycling Guide', 'Apakah Anda tahu arti dari kode segitiga di bawah botol plastik Anda? Temukan arti dari masing-masing kode nomor plastik (PETE hingga OTHER) di sini.', 'Plastik memiliki berbagai jenis polimer dengan karakteristik daur ulang yang berbeda. Kode daur ulang plastik berkisar dari nomor 1 hingga 7. \n- Kode 1 (PET/PETE) biasa digunakan untuk botol air mineral sekali pakai, sangat mudah didaur ulang.\n- Kode 2 (HDPE) untuk botol susu cair atau sampo, kuat dan sangat aman didaur ulang.\n- Kode 3 (PVC) untuk pipa air, sulit didaur ulang dan mengandung zat berbahaya.\n- Kode 4 (LDPE) untuk kantong plastik belanjaan.\n- Kode 5 (PP) untuk wadah makanan dan botol bayi, tahan panas tinggi dan aman.\n- Kode 6 (PS) atau styrofoam, sulit didaur ulang dan berbahaya jika dipanaskan.\n- Kode 7 (OTHER) untuk jenis lain seperti polikarbonat. Selalu periksa kode segitiga sebelum memilah!', '7 min read', '/images/articles/plastic_codes.jpg'),
('E-Waste Management: Bahaya Membuang Elektronik Sembarangan', 'E-Waste', 'Sampah elektronik (HP bekas, baterai, bohlam lampu) mengandung logam berat yang dapat mencemari air tanah. Pelajari cara penanganan yang benar.', 'Sampah elektronik atau E-Waste mengandung bahan kimia berbahaya dan beracun (B3) seperti merkuri, timbal, kadmium, dan kromium heksavalen. Membuang barang elektronik bersama sampah domestik harian berisiko merusak sistem lingkungan karena racun tersebut dapat meresap ke dalam air tanah saat terurai di TPA. Langkah terbaik dalam menangani E-Waste adalah mengumpulkannya secara terpisah dan menyalurkannya ke Drop Point khusus terdekat atau Bank Sampah yang terafiliasi dengan pabrik pengelola limbah berbahaya agar logam berharganya dapat diekstraksi secara aman.', '6 min read', '/images/articles/ewaste_danger.jpg'),
('Zero Waste Lifestyle: Langkah Kecil untuk Pemula', 'Zero Waste', 'Ingin mengurangi produksi sampah harian tetapi bingung harus mulai dari mana? Ini 5 langkah praktis untuk memulai perjalanan zero waste Anda.', 'Gaya hidup bebas sampah (Zero Waste) bukan berarti Anda tidak menghasilkan sampah sama sekali dalam semalam, melainkan sebuah komitmen berkelanjutan untuk mengurangi serta meminimalkan limbah. Bagi pemula, Anda bisa menerapkan prinsip 5R: Refuse (Tolak barang sekali pakai seperti sedotan plastik), Reduce (Kurangi pembelian barang dengan kemasan plastik berlebih), Reuse (Gunakan kembali tas belanja dan botol minum portabel), Recycle (Pilah sampah anorganik agar dapat diolah kembali), dan Rot (Buat kompos dari sisa makanan harian Anda). Langkah kecil dari setiap orang akan memberikan dampak besar bagi kelestarian bumi.', '8 min read', '/images/articles/zerowaste_tips.jpg');
