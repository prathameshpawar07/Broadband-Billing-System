-- ==========================================
-- DATABASE: broadbandbillingsys
-- ==========================================
CREATE DATABASE IF NOT EXISTS broadbandbillingsys;
USE broadbandbillingsys;

-- ==========================================
-- TABLE: admin_sign_in
-- ==========================================
CREATE TABLE IF NOT EXISTS admin_sign_in (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL
);

-- ==========================================
-- TABLE: broadband_plans
-- ==========================================
CREATE TABLE IF NOT EXISTS broadband_plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    plan_name VARCHAR(100) NOT NULL UNIQUE,
    speed VARCHAR(50) NOT NULL,
    price DOUBLE NOT NULL,
    validity VARCHAR(50) NOT NULL
);

-- ==========================================
-- TABLE: sign_in (User Registration Table)
-- ==========================================
CREATE TABLE IF NOT EXISTS sign_in (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    mobilenumber BIGINT NOT NULL,
    city VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- TABLE: bill
-- ==========================================
CREATE TABLE IF NOT EXISTS bill (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(150) NOT NULL,
    customer_mobile VARCHAR(15) NOT NULL,
    customer_address VARCHAR(255) NOT NULL,

    plan_id BIGINT NOT NULL,
    plan_name VARCHAR(100) NOT NULL,
    speed VARCHAR(50) NOT NULL,
    price DOUBLE NOT NULL,
    validity VARCHAR(50) NOT NULL,

    bill_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'UNPAID',

    CONSTRAINT fk_plan FOREIGN KEY (plan_id)
    REFERENCES broadband_plans(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
);

-- ==========================================
-- TABLE: service_request
-- ==========================================
CREATE TABLE IF NOT EXISTS service_request (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_mobile VARCHAR(15) NOT NULL,
    issue_type VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ==========================================
-- DEFAULT ADMIN INSERT
-- ==========================================
INSERT IGNORE INTO admin_sign_in (username, password)
VALUES ('admin', 'admin123');

-- ==========================================
-- DEFAULT BROADBAND PLANS INSERT
-- ==========================================
INSERT IGNORE INTO broadband_plans (plan_name, speed, price, validity) VALUES
('Basic', '100 Mbps', 699.0, '30 Days'),
('Standard', '200 Mbps', 999.0, '30 Days'),
('Premium', '300 Mbps', 1499.0, '30 Days'),
('Ultra', '500 Mbps', 1999.0, '30 Days'),
('Gamer', '1 Gbps', 2499.0, '30 Days');
