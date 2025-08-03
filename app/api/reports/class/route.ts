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
    const classId = searchParams.get("classId")
    const examType = searchParams.get("examType") || "Final"
    const academicYear = searchParams.get("academicYear") || "2024-2025"

    if (!classId) {
      return NextResponse.json({ error: "Class ID is required" }, { status: 400 })
    }

    // Get all students in the class
    const students = dbHelpers.getStudentsByClass(parseInt(classId)) as any[]
    const subjects = dbHelpers.getAllSubjects() as any[]

    // Calculate results for each student
    const results = students.map((student: any) => {
      const marks = dbHelpers.getStudentMarks(student.id, academicYear) as any[]
      const attendance = dbHelpers.getStudentAttendance(student.id, academicYear) as any

      // Get marks for each subject
      const subjectMarks: { [key: string]: number } = {}
      let totalMarks = 0

      subjects.forEach((subject: any) => {
        const mark = marks.find((m: any) => m.subject_id === subject.id && m.exam_type === examType)
        const marksObtained = mark ? mark.marks_obtained : 0
        subjectMarks[subject.code] = marksObtained
        totalMarks += marksObtained
      })

      // Calculate percentage and grade
      const totalFullMarks = subjects.reduce((sum: number, subject: any) => sum + subject.full_marks, 0)
      const percentage = totalFullMarks > 0 ? (totalMarks / totalFullMarks) * 100 : 0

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

      return {
        student_id: student.id,
        student_name: student.name,
        roll_number: student.roll_number,
        subjects: subjectMarks,
        total_marks: totalMarks,
        percentage,
        grade: getGrade(percentage),
        attendance_percentage: attendance?.attendance_percentage || 0,
        rank: 0 // Will be calculated after sorting
      }
    })

    // Sort by total marks (descending) and assign ranks
    results.sort((a, b) => b.total_marks - a.total_marks)
    results.forEach((result, index) => {
      result.rank = index + 1
    })

    // Sort by roll number for display
    results.sort((a, b) => {
      const rollA = parseInt(a.roll_number) || 0
      const rollB = parseInt(b.roll_number) || 0
      return rollA - rollB
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error("Error generating class report:", error)
    return NextResponse.json({ error: "Failed to generate class report" }, { status: 500 })
  }
}
