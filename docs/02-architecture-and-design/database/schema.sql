-- ========================================================
-- Etherna Story Database Schema (MySQL)
-- Ditranslasikan presisi dari rancangan model erd.xml
-- ========================================================

CREATE DATABASE IF NOT EXISTS etherna_story_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE etherna_story_db;

-- 1. Tabel users
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'client'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Tabel photographer
CREATE TABLE IF NOT EXISTS photographer (
  photographer_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  photographer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  CONSTRAINT fk_photographer_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Tabel service
CREATE TABLE IF NOT EXISTS service (
  service_id INT AUTO_INCREMENT PRIMARY KEY,
  service_name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  price_per_hour DECIMAL(12, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Tabel schedule
CREATE TABLE IF NOT EXISTS schedule (
  schedule_id INT AUTO_INCREMENT PRIMARY KEY,
  photographer_id INT NOT NULL,
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'available',
  CONSTRAINT fk_schedule_photographer FOREIGN KEY (photographer_id) REFERENCES photographer(photographer_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Tabel booking
CREATE TABLE IF NOT EXISTS booking (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  service_id INT NOT NULL,
  booking_code VARCHAR(50) NOT NULL UNIQUE,
  booking_date DATE NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  duration INT NOT NULL,
  price_per_hour DECIMAL(12, 2) NOT NULL,
  total_price DECIMAL(12, 2) NOT NULL,
  booking_status VARCHAR(50) NOT NULL DEFAULT 'pending',
  notes TEXT NULL,
  CONSTRAINT fk_booking_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_booking_service FOREIGN KEY (service_id) REFERENCES service(service_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Tabel booking_schedule
CREATE TABLE IF NOT EXISTS booking_schedule (
  booking_schedule_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  schedule_id INT NOT NULL,
  CONSTRAINT fk_bs_booking FOREIGN KEY (booking_id) REFERENCES booking(booking_id) ON DELETE CASCADE,
  CONSTRAINT fk_bs_schedule FOREIGN KEY (schedule_id) REFERENCES schedule(schedule_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Tabel payment
CREATE TABLE IF NOT EXISTS payment (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  order_id VARCHAR(100) NOT NULL UNIQUE,
  payment_methode VARCHAR(50) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  transaction_status VARCHAR(50) NOT NULL DEFAULT 'pending',
  paid_at TIMESTAMP NULL,
  expired_at TIMESTAMP NULL,
  CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES booking(booking_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Tabel transaction
CREATE TABLE IF NOT EXISTS transaction (
  transaction_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  payment_id INT NOT NULL,
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  amount DECIMAL(12, 2) NOT NULL,
  description TEXT NULL,
  CONSTRAINT fk_transaction_booking FOREIGN KEY (booking_id) REFERENCES booking(booking_id) ON DELETE CASCADE,
  CONSTRAINT fk_transaction_payment FOREIGN KEY (payment_id) REFERENCES payment(payment_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
