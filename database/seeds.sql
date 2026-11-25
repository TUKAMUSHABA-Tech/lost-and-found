-- =============================================================================
-- UCU Campus Lost and Found System - Fictional Seed Data
-- Passwords for all fictional demo accounts are hashed with bcrypt (cost=10)
-- Default password for all seeded users: "Password123!"
-- =============================================================================

USE `ucu_lost_found`;

-- Clear existing data
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `claims`;
TRUNCATE TABLE `items`;
TRUNCATE TABLE `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- Seed Users
-- Bcrypt hash for 'Password123!' is '$2a$10$vI8aWBnW3fID.ZQ4/zo1G.q1lR0e0uK0L6YgqUqHw5p5N.w9y2XnK' (or generated dynamically)
INSERT INTO `users` (`id`, `name`, `email`, `student_id`, `phone`, `password_hash`, `role`) VALUES
(1, 'Campus Administrator', 'admin@ucu.ac.ug', 'ADM/2026/01', '+256701000001', '$2a$10$3euPcGzVj7hZkFhZ0W2jheF.99H2L6gX1z8iRkF4uC0nL0vK1x5rS', 'admin'),
(2, 'Okello Kenneth', 'okello@ucu.ac.ug', 'S23B14/042', '+256772111222', '$2a$10$3euPcGzVj7hZkFhZ0W2jheF.99H2L6gX1z8iRkF4uC0nL0vK1x5rS', 'student'),
(3, 'Namusoke Grace', 'namusoke@ucu.ac.ug', 'S23B14/089', '+256783333444', '$2a$10$3euPcGzVj7hZkFhZ0W2jheF.99H2L6gX1z8iRkF4uC0nL0vK1x5rS', 'student'),
(4, 'Mbabazi Brian', 'mbabazi@ucu.ac.ug', 'S23B13/110', '+256754555666', '$2a$10$3euPcGzVj7hZkFhZ0W2jheF.99H2L6gX1z8iRkF4uC0nL0vK1x5rS', 'student');

-- Seed Items (Based on the official exam case study and campus locations)
INSERT INTO `items` (`id`, `user_id`, `type`, `title`, `category`, `public_description`, `identifying_details`, `campus_location`, `date_incident`, `image_url`, `status`) VALUES
-- 1. Found Keys by Namusoke (Case Study item)
(1, 3, 'found', 'Keys with Blue Keyring', 'Keys', 'Set of brass keys attached to a blue oval keyring found underneath a lecture chair. Handed over to the N5B Departmental Office.', 'Back of keyring is inscribed with "Okello K. - Room 14 Premium Hostel". Keys include one Yale padlock key with red rubber cap.', 'N5B Lecture Hall', '2026-11-20', 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80', 'open'),

-- 2. Lost Report by Okello (Case Study item)
(2, 2, 'lost', 'Missing Hostel & Room Keys', 'Keys', 'Lost a bunch of keys after attending Health and Wholeness lecture in N5B, eating at Touch of Class Restaurant, and revising at Hamu Mukasa Library. Has a distinct blue keyring.', NULL, 'N5B Lecture Hall', '2026-11-20', NULL, 'open'),

-- 3. Found HP Laptop Charger
(3, 4, 'found', 'HP 65W Blue-Pin Laptop Charger', 'Electronics', 'Black original HP 65W smart AC adapter with blue tip barrel connector left on the corner dining table.', 'Serial number ending in CN-8823; blue electrical tape wrapped near the power brick joint.', 'Touch of Class Restaurant', '2026-11-21', 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=600&auto=format&fit=crop&q=80', 'open'),

-- 4. Lost Spiral Notebook
(4, 2, 'lost', 'A4 Spiral Notebook - CSC1202 Notes', 'Books & Stationery', 'Hardcover blue spiral notebook containing comprehensive lecture notes and assignment drafts for Web & Mobile Development.', NULL, 'Hamu Mukasa Library', '2026-11-22', NULL, 'open'),

-- 5. Found UCU Student ID Card (Already returned scenario for testing)
(5, 3, 'found', 'UCU Student ID Card - Faculty of Social Sciences', 'ID & Documents', 'Plastic UCU student identity card picked up outside the campus chapel lawn.', 'Student ID: S22B11/014, Name: Ainomugisha Sarah, Year 2.', 'Main Campus Hall', '2026-11-18', NULL, 'returned');

-- Seed Sample Claims
INSERT INTO `claims` (`id`, `item_id`, `claimant_id`, `claim_evidence`, `contact_phone`, `status`, `admin_notes`, `reviewed_by`, `reviewed_at`) VALUES
-- Sarah claimed and returned her ID
(1, 5, 4, 'It belongs to my classmate Sarah Ainomugisha; she authorized me to pick it up with her registration slip.', '+256754555666', 'completed', 'Identity verified against student registry. Handed over at Security Desk.', 1, '2026-11-19 14:30:00');
