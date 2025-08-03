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
    const academicYear = searchParams.get("academicYear") || "2024-2025"

    if (!studentId) {
      return NextResponse.json({ error: "Student ID is required" }, { status: 400 })
    }

    const marks = dbHelpers.getStudentMarks(parseInt(studentId), academicYear)
    return NextResponse.json(marks)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch marks" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { marks } = await request.json()

    // Handle bulk marks insertion/update
    if (Array.isArray(marks)) {
      for (const mark of marks) {
        const { studentId, subjectId, marksObtained, examType, academicYear } = mark
        dbHelpers.addOrUpdateMarks(studentId, subjectId, marksObtained, examType, academicYear)
      }
    } else {
      // Handle single mark insertion/update
      const { studentId, subjectId, marksObtained, examType, academicYear } = marks
      dbHelpers.addOrUpdateMarks(studentId, subjectId, marksObtained, examType, academicYear)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to save marks" }, { status: 500 })
  }
}
