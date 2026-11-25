-- =============================================================================
-- UGANDA CHRISTIAN UNIVERSITY (UCU)
-- Faculty of Engineering, Design and Technology
-- Department of Computing and Technology
-- Course: CSC1202 - Web and Mobile Applications Development
-- Project: UCU Campus Lost and Found System
-- Database Schema: ucu_lost_found
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `ucu_lost_found` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ucu_lost_found`;

-- 1. USERS TABLE
-- Stores accounts for students and administrators
DROP TABLE IF EXISTS `claims`;
DROP TABLE IF EXISTS `items`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `student_id` VARCHAR(50) DEFAULT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('student', 'admin') NOT NULL DEFAULT 'student',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_user_email` (`email`),
  INDEX `idx_user_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ITEMS TABLE
-- Stores lost and found reports
-- NOTE: identifying_details must NEVER be returned in public queries
CREATE TABLE `items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `type` ENUM('lost', 'found') NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `category` ENUM(
    'Keys',
    'Electronics',
    'ID & Documents',
    'Bags & Wallets',
    'Books & Stationery',
    'Clothing & Accessories',
    'Other'
  ) NOT NULL,
  `public_description` TEXT NOT NULL,
  `identifying_details` TEXT DEFAULT NULL COMMENT 'Private secret field visible only to reporter and administrator',
  `campus_location` VARCHAR(150) NOT NULL,
  `date_incident` DATE NOT NULL,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('open', 'claimed_pending_review', 'approved_for_collection', 'returned') NOT NULL DEFAULT 'open',
  `returned_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_items_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_item_type_status` (`type`, `status`),
  INDEX `idx_item_location` (`campus_location`),
  INDEX `idx_item_category` (`category`),
  INDEX `idx_item_date` (`date_incident`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. CLAIMS TABLE
-- Stores ownership claims submitted by students
-- Enforces private verification evidence
CREATE TABLE `claims` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `item_id` INT NOT NULL,
  `claimant_id` INT NOT NULL,
  `claim_evidence` TEXT NOT NULL COMMENT 'Private ownership proof visible only to claimant and administrator',
  `contact_phone` VARCHAR(30) DEFAULT NULL,
  `status` ENUM('pending', 'approved', 'rejected', 'completed') NOT NULL DEFAULT 'pending',
  `admin_notes` TEXT DEFAULT NULL COMMENT 'Decision reason or collection instructions',
  `reviewed_by` INT DEFAULT NULL,
  `reviewed_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_claims_item` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_claims_claimant` FOREIGN KEY (`claimant_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_claims_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  INDEX `idx_claims_item` (`item_id`),
  INDEX `idx_claims_claimant` (`claimant_id`),
  INDEX `idx_claims_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
