import Database from "better-sqlite3"
import path from "path"

const dbPath = path.join(process.cwd(), "school.db")
const db = new Database(dbPath)

// Enable foreign keys
db.pragma("foreign_keys = ON")

export default db

// Database helper functions
export const dbHelpers = {
  // Admin functions
  getAdmin: (username: string) => {
    return db.prepare("SELECT * FROM admins WHERE username = ?").get(username)
  },

  // Class functions
  getAllClasses: () => {
    return db.prepare("SELECT * FROM classes ORDER BY name, section").all()
  },

  addClass: (name: string, section: string, academicYear: string) => {
    return db
      .prepare("INSERT INTO classes (name, section, academic_year) VALUES (?, ?, ?)")
      .run(name, section, academicYear)
  },

  // Subject functions
  getAllSubjects: () => {
    return db.prepare("SELECT * FROM subjects ORDER BY name").all()
  },

  addSubject: (name: string, code: string, fullMarks: number, passMarks: number) => {
    return db
      .prepare("INSERT INTO subjects (name, code, full_marks, pass_marks) VALUES (?, ?, ?, ?)")
      .run(name, code, fullMarks, passMarks)
  },

  updateSubject: (id: number, name: string, code: string, fullMarks: number, passMarks: number) => {
    return db
      .prepare("UPDATE subjects SET name = ?, code = ?, full_marks = ?, pass_marks = ? WHERE id = ?")
      .run(name, code, fullMarks, passMarks, id)
  },

  deleteSubject: (id: number) => {
    return db.prepare("DELETE FROM subjects WHERE id = ?").run(id)
  },

  // Student functions
  getAllStudents: () => {
    return db
      .prepare(`
      SELECT s.*, c.name as class_name, c.section 
      FROM students s 
      JOIN classes c ON s.class_id = c.id 
      ORDER BY s.roll_number
    `)
      .all()
  },

  getStudentsByClass: (classId: number) => {
    return db
      .prepare(`
      SELECT s.*, c.name as class_name, c.section 
      FROM students s 
      JOIN classes c ON s.class_id = c.id 
      WHERE s.class_id = ? 
      ORDER BY s.roll_number
    `)
      .all(classId)
  },

  addStudent: (
    rollNumber: string,
    name: string,
    classId: number,
    dateOfBirth: string,
    address: string,
    phone: string,
    email: string,
    guardianName: string,
    guardianPhone: string,
  ) => {
    return db
      .prepare(
        "INSERT INTO students (roll_number, name, class_id, date_of_birth, address, phone, email, guardian_name, guardian_phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(rollNumber, name, classId, dateOfBirth, address, phone, email, guardianName, guardianPhone)
  },

  updateStudent: (
    id: number,
    rollNumber: string,
    name: string,
    classId: number,
    dateOfBirth: string,
    address: string,
    phone: string,
    email: string,
    guardianName: string,
    guardianPhone: string,
  ) => {
    return db
      .prepare(
        "UPDATE students SET roll_number = ?, name = ?, class_id = ?, date_of_birth = ?, address = ?, phone = ?, email = ?, guardian_name = ?, guardian_phone = ? WHERE id = ?",
      )
      .run(rollNumber, name, classId, dateOfBirth, address, phone, email, guardianName, guardianPhone, id)
  },

  deleteStudent: (id: number) => {
    return db.prepare("DELETE FROM students WHERE id = ?").run(id)
  },

  // Marks functions
  getStudentMarks: (studentId: number, academicYear: string) => {
    return db
      .prepare(`
      SELECT m.*, s.name as subject_name, s.full_marks, s.pass_marks 
      FROM marks m 
      JOIN subjects s ON m.subject_id = s.id 
      WHERE m.student_id = ? AND m.academic_year = ?
    `)
      .all(studentId, academicYear)
  },

  addOrUpdateMarks: (
    studentId: number,
    subjectId: number,
    marksObtained: number,
    examType: string,
    academicYear: string,
  ) => {
    return db
      .prepare(`
      INSERT INTO marks (student_id, subject_id, marks_obtained, exam_type, academic_year) 
      VALUES (?, ?, ?, ?, ?) 
      ON CONFLICT(student_id, subject_id, exam_type, academic_year) 
      DO UPDATE SET marks_obtained = excluded.marks_obtained
    `)
      .run(studentId, subjectId, marksObtained, examType, academicYear)
  },

  getClassResults: (classId: number, academicYear: string) => {
    return db
      .prepare(`
      SELECT 
        s.id as student_id,
        s.roll_number,
        s.name as student_name,
        sub.name as subject_name,
        sub.full_marks,
        m.marks_obtained,
        COALESCE(att.attendance_percentage, 0) as attendance_percentage
      FROM students s
      JOIN classes c ON s.class_id = c.id
      LEFT JOIN marks m ON s.id = m.student_id AND m.academic_year = ?
      LEFT JOIN subjects sub ON m.subject_id = sub.id
      LEFT JOIN (
        SELECT 
          student_id,
          ROUND((COUNT(CASE WHEN status = 'Present' THEN 1 END) * 100.0 / COUNT(*)), 2) as attendance_percentage
        FROM attendance 
        WHERE academic_year = ?
        GROUP BY student_id
      ) att ON s.id = att.student_id
      WHERE s.class_id = ?
      ORDER BY s.roll_number, sub.name
    `)
      .all(academicYear, academicYear, classId)
  },

  // Attendance functions
  markAttendance: (studentId: number, date: string, status: string, academicYear: string) => {
    return db
      .prepare(`
      INSERT INTO attendance (student_id, date, status, academic_year) 
      VALUES (?, ?, ?, ?) 
      ON CONFLICT(student_id, date) 
      DO UPDATE SET status = excluded.status
    `)
      .run(studentId, date, status, academicYear)
  },

  getStudentAttendance: (studentId: number, academicYear: string) => {
    return db
      .prepare(`
      SELECT 
        COUNT(*) as total_days,
        COUNT(CASE WHEN status = 'Present' THEN 1 END) as present_days,
        ROUND((COUNT(CASE WHEN status = 'Present' THEN 1 END) * 100.0 / COUNT(*)), 2) as attendance_percentage
      FROM attendance 
      WHERE student_id = ? AND academic_year = ?
    `)
      .get(studentId, academicYear)
  },

  // Get attendance records for a specific class and date
  getClassAttendanceForDate: (classId: number, date: string) => {
    return db
      .prepare(`
      SELECT 
        a.student_id,
        a.date,
        a.status,
        s.name as student_name,
        s.roll_number
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      WHERE s.class_id = ? AND a.date = ?
      ORDER BY s.roll_number
    `)
      .all(classId, date)
  },

  // Get attendance summary for all students in a class
  getClassAttendanceSummary: (classId: number, academicYear: string) => {
    return db
      .prepare(`
      SELECT 
        s.id as student_id,
        s.name as student_name,
        s.roll_number,
        COUNT(a.id) as total_days,
        COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as present_days,
        COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absent_days,
        COUNT(CASE WHEN a.status = 'Late' THEN 1 END) as late_days,
        ROUND((COUNT(CASE WHEN a.status = 'Present' THEN 1 END) * 100.0 / COUNT(a.id)), 2) as attendance_percentage
      FROM students s
      LEFT JOIN attendance a ON s.id = a.student_id AND a.academic_year = ?
      WHERE s.class_id = ?
      GROUP BY s.id, s.name, s.roll_number
      ORDER BY s.roll_number
    `)
      .all(academicYear, classId)
  },

  // Get students by class with optional filtering
  getStudentsByClass: (classId: number) => {
    return db
      .prepare(`
      SELECT s.*, c.name as class_name, c.section 
      FROM students s 
      JOIN classes c ON s.class_id = c.id 
      WHERE s.class_id = ? 
      ORDER BY s.roll_number
    `)
      .all(classId)
  },
}
