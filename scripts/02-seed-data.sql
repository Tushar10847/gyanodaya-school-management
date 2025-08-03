-- Insert default admin
INSERT OR IGNORE INTO admins (username, password) VALUES ('admin', 'admin123');

-- Insert sample classes
INSERT OR IGNORE INTO classes (name, section, academic_year) VALUES 
('Class 1', 'A', '2024-2025'),
('Class 2', 'A', '2024-2025'),
('Class 3', 'A', '2024-2025'),
('Class 4', 'A', '2024-2025'),
('Class 5', 'A', '2024-2025'),
('Class 6', 'A', '2024-2025'),
('Class 7', 'A', '2024-2025'),
('Class 8', 'A', '2024-2025'),
('Class 9', 'A', '2024-2025'),
('Class 10', 'A', '2024-2025');

-- Insert sample subjects
INSERT OR IGNORE INTO subjects (name, code, full_marks, pass_marks) VALUES 
('English', 'ENG', 100, 32),
('Mathematics', 'MATH', 100, 32),
('Science', 'SCI', 100, 32),
('Social Studies', 'SS', 100, 32),
('Nepali', 'NEP', 100, 32),
('Computer Science', 'CS', 100, 32),
('Physical Education', 'PE', 50, 16);

-- Insert sample students
INSERT OR IGNORE INTO students (roll_number, name, class_id, guardian_name, guardian_phone) VALUES 
('2024001', 'Ram Bahadur Thapa', 9, 'Krishna Thapa', '9841234567'),
('2024002', 'Sita Kumari Sharma', 9, 'Hari Sharma', '9841234568'),
('2024003', 'Gita Poudel', 9, 'Shyam Poudel', '9841234569'),
('2024004', 'Hari Prasad Oli', 10, 'Dhan Oli', '9841234570'),
('2024005', 'Maya Gurung', 10, 'Tek Gurung', '9841234571');
