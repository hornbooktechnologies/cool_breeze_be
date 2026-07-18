CREATE DATABASE IF NOT EXISTS `ac_quotation_db`;
USE `ac_quotation_db`;

-- Table for Leads (Customers)
CREATE TABLE IF NOT EXISTS `leads` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(20) NOT NULL,
  `address` TEXT NOT NULL,
  `requirement` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table for Lead Services (History)
CREATE TABLE IF NOT EXISTS `services` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `lead_id` INT NOT NULL,
  `service_date` DATE NOT NULL,
  `next_service_date` DATE NOT NULL,
  `description` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE CASCADE
);

-- Table for Estimations and Bills
CREATE TABLE IF NOT EXISTS `estimations_bills` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `type` ENUM('estimation', 'bill') NOT NULL,
  `client_name` VARCHAR(255) NOT NULL,
  `phone_number` VARCHAR(20) NOT NULL,
  `address` TEXT NOT NULL,
  `requirement` TEXT,
  `total_cost` DECIMAL(10, 2) DEFAULT 0.00,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table for Estimation/Bill Items
CREATE TABLE IF NOT EXISTS `estimation_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `estimation_id` INT NOT NULL,
  `part_name` VARCHAR(255) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `quantity` INT NOT NULL,
  `cost` DECIMAL(10, 2) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`estimation_id`) REFERENCES `estimations_bills`(`id`) ON DELETE CASCADE
);
