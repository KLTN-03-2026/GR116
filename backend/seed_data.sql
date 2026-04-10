-- SQL Seed Data for Freelancer AI Matching System
-- Target: MySQL / MariaDB
-- Default Password for all users: password123 (Hashed with bcrypt 10 rounds)

SET FOREIGN_KEY_CHECKS = 0;

-- Clear existing data (Optional, uncomment if needed)
-- TRUNCATE TABLE Contracts;
-- TRUNCATE TABLE Invitations;
-- TRUNCATE TABLE Certificates;
-- TRUNCATE TABLE Jobs;
-- TRUNCATE TABLE Profiles;
-- TRUNCATE TABLE Users;

-- 1. Users (Admins, Clients, Freelancers)
INSERT INTO Users (id, fullName, email, password, role, isActive, createdAt, updatedAt) VALUES
('u0000000-0000-0000-0000-000000000001', 'Hệ thống Admin', 'admin@freelancerai.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'admin', 1, NOW(), NOW()),
('u0000000-0000-0000-0000-000000000002', 'Dương Tuấn Kiệt', 'kiet.admin@freelancerai.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'admin', 1, NOW(), NOW()),

('c0000000-0000-0000-0000-000000000001', 'Nguyễn Văn A (Client)', 'clientA@gmail.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'client', 1, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000002', 'Trần Thị B (TechCorp)', 'techcorp@support.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'client', 1, NOW(), NOW()),
('c0000000-0000-0000-0000-000000000003', 'Phạm Minh C (StartUp)', 'startupZ@outlook.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'client', 1, NOW(), NOW()),

('f0000000-0000-0000-0000-000000000001', 'Lê Hoàng D (Fullstack)', 'freelancerD@gmail.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'freelancer', 1, NOW(), NOW()),
('f0000000-0000-0000-0000-000000000002', 'Vũ Thị E (UI/UX)', 'designerE@gmail.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'freelancer', 1, NOW(), NOW()),
('f0000000-0000-0000-0000-000000000003', 'Hoàng Gia F (NodeJS)', 'devNode@gmail.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'freelancer', 1, NOW(), NOW()),
('f0000000-0000-0000-0000-000000000004', 'Đặng Lan G (Python)', 'pythonExpert@gmail.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'freelancer', 1, NOW(), NOW()),
('f0000000-0000-0000-0000-000000000005', 'Bùi Đức H (Data)', 'dataMaster@gmail.com', '$2y$10$vI8tm7Gv7DSR/13pWq13.u8JmPJW0QYl.X5uM6G1X5O/I7eF1G1u', 'freelancer', 1, NOW(), NOW());

-- 2. Profiles (Detailed info)
INSERT INTO Profiles (id, userId, bio, skills, experience, location, rateHourly, availability, averageRating, isVerified, createdAt, updatedAt) VALUES
('p0000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'Chuyên gia Fullstack với 5 năm kinh nghiệm React và NodeJS.', '["React", "NodeJS", "TypeScript", "MySQL"]', '5 năm tại TechCombank và FPT Software.', 'Hà Nội, VN', 25.00, 1, 4.8, 1, NOW(), NOW()),
('p0000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000002', 'UI/UX Designer chuyên thiết kế app mobile và dashboard.', '["Figma", "Adobe XD", "TailwindCSS", "Responsive"]', 'Làm việc tự do cho nhiều startup tại Mỹ.', 'Hồ Chí Minh, VN', 20.00, 1, 4.9, 1, NOW(), NOW()),
('p0000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000003', 'Backend Engineer đam mê tối ưu performance.', '["NodeJS", "Express", "PostgreSQL", "Redis"]', 'Xây dựng hệ thống real-time cho ứng dụng chat.', 'Đà Nẵng, VN', 30.00, 1, 4.5, 0, NOW(), NOW()),
('p0000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000004', 'Python Developer chuyên về AI và Machine Learning.', '["Python", "FastAPI", "Tensorflow", "PyTorch"]', '2 năm nghiên cứu AI tại Đại học Bách Khoa.', 'Hà Nội, VN', 35.00, 1, 5.0, 1, NOW(), NOW()),
('p0000000-0000-0000-0000-000000000005', 'f0000000-0000-0000-0000-000000000005', 'Data Analyst với khả năng trực quan hóa dữ liệu đỉnh cao.', '["SQL", "Python", "Tableau", "PowerBI"]', 'Làm việc tại Grab Data Team.', 'Hồ Chí Minh, VN', 28.00, 1, 4.7, 0, NOW(), NOW());

-- 3. Jobs (Projects)
INSERT INTO Jobs (id, clientId, title, description, requiredSkills, budget, duration, location, status, deadline, createdAt, updatedAt) VALUES
('j0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Phát triển E-commerce Website', 'Cần xây dựng website bán hàng quần áo tích hợp VNPAY.', '["React", "NodeJS", "MySQL", "TailwindCSS"]', 1500.00, '3 tháng', 'Hà Nội', 'open', '2026-05-01', NOW(), NOW()),
('j0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Thiết kế Landing Page công ty Tech', 'Thiết kế landing page hiện đại, responsive cao.', '["Figma", "TailwindCSS", "React"]', 500.00, '2 tuần', 'Remote', 'open', '2026-04-15', NOW(), NOW()),
('j0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003', 'Xây dựng chatbot AI tư vấn bán hàng', 'Tích hợp Gemini API vào hệ thống tư vấn khách hàng.', '["Python", "Gemini API", "FastAPI"]', 2000.00, '1 tháng', 'Hồ Chí Minh', 'open', '2026-06-20', NOW(), NOW());

-- 4. Certificates (Verification)
INSERT INTO Certificates (id, userId, title, fileUrl, status, createdAt, updatedAt) VALUES
('cert000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'AWS Certified Solutions Architect', '/uploads/certificates/cert1.pdf', 'approved', NOW(), NOW()),
('cert000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000004', 'Google Professional Machine Learning Engineer', '/uploads/certificates/cert2.pdf', 'approved', NOW(), NOW()),
('cert000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000005', 'IBM Data Science Professional', '/uploads/certificates/cert3.pdf', 'pending', NOW(), NOW());

-- 5. Invitations
INSERT INTO Invitations (id, jobId, freelancerId, clientId, message, status, createdAt, updatedAt) VALUES
('inv00000-0000-0000-0000-000000000001', 'j0000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Tôi rất ấn tượng với profile của bạn. Mời bạn tham gia dự án thương mại điện tử của tôi.', 'accepted', NOW(), NOW());

-- 6. Contracts
INSERT INTO Contracts (id, jobId, freelancerId, clientId, terms, budget, status, isFinalized, createdAt, updatedAt) VALUES
('con00000-0000-0000-0000-000000000001', 'j0000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Hoàn thành module người dùng và thanh toán VNPAY trong tháng đầu tiên.', 1500.00, 'signed', 1, NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;
