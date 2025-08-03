import { type NextRequest, NextResponse } from "next/server"
import { dbHelpers } from "@/lib/database"
import { getSessionFromRequest } from "@/lib/auth"

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { searchParams } = new URL(request.url)
    const studentId = searchParams.get("studentId")
    const examType = searchParams.get("examType") || "Final"
    const academicYear = searchParams.get("academicYear") || "2024-2025"

    if (!studentId) {
      return NextResponse.json({ error: "Student ID is required" }, { status: 400 })
    }

    // Get student basic info
    const students = dbHelpers.getAllStudents() as any[]
    const student = students.find((s: any) => s.id === parseInt(studentId))
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 })
    }

    // Get student marks
    const marks = dbHelpers.getStudentMarks(parseInt(studentId), academicYear) as any[]
    const subjects = dbHelpers.getAllSubjects() as any[]
    
    // Get attendance data
    const attendance = dbHelpers.getStudentAttendance(parseInt(studentId), academicYear) as any

    // Calculate subject-wise marks with status
    const subjectMarks = subjects.map((subject: any) => {
      const mark = marks.find((m: any) => m.subject_id === subject.id && m.exam_type === examType)
      const marksObtained = mark ? mark.marks_obtained : 0
      const status = marksObtained >= subject.pass_marks ? 'Pass' : 'Fail'
      
      return {
        subject_id: subject.id,
        subject_name: subject.name,
        subject_code: subject.code,
        full_marks: subject.full_marks,
        pass_marks: subject.pass_marks,
        marks_obtained: marksObtained,
        status
      }
    })

    // Calculate totals
    const totalMarks = subjectMarks.reduce((sum, subject) => sum + subject.marks_obtained, 0)
    const totalFullMarks = subjectMarks.reduce((sum, subject) => sum + subject.full_marks, 0)
    const percentage = totalFullMarks > 0 ? (totalMarks / totalFullMarks) * 100 : 0

    // Calculate grade
    const getGrade = (percentage: number) => {
      if (percentage >= 90) return 'A+'
      if (percentage >= 80) return 'A'
      if (percentage >= 70) return 'B+'
      if (percentage >= 60) return 'B'
      if (percentage >= 50) return 'C+'
      if (percentage >= 40) return 'C'
      if (percentage >= 32) return 'D'
      return 'F'
    }

    // Get class ranking (simplified - would need more complex query for actual ranking)
    const classStudents = dbHelpers.getStudentsByClass(student.class_id) as any[]
    const studentRanks = classStudents.map((s: any) => {
      const sMarks = dbHelpers.getStudentMarks(s.id, academicYear) as any[]
      const sTotal = sMarks
        .filter((m: any) => m.exam_type === examType)
        .reduce((sum: number, m: any) => sum + m.marks_obtained, 0)
      return { studentId: s.id, total: sTotal }
    }).sort((a: any, b: any) => b.total - a.total)

    const rank = studentRanks.findIndex((r: any) => r.studentId === parseInt(studentId)) + 1

    const report = {
      student_id: student.id,
      student_name: student.name,
      roll_number: student.roll_number,
      class_name: student.class_name,
      section: student.section,
      subjects: subjectMarks,
      total_marks: totalMarks,
      total_full_marks: totalFullMarks,
      percentage,
      grade: getGrade(percentage),
      rank,
      attendance_percentage: attendance?.attendance_percentage || 0,
      attendance_status: (attendance?.attendance_percentage || 0) >= 75 ? 'Good' : 'Poor'
    }

    return NextResponse.json(report)
  } catch (error) {
    console.error("Error generating individual report:", error)
    return NextResponse.json({ error: "Failed to generate individual report" }, { status: 500 })
  }
}
