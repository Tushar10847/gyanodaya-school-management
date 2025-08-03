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
    const date = searchParams.get("date")

    if (!classId || !date) {
      return NextResponse.json({ error: "Class ID and date are required" }, { status: 400 })
    }

    // Get attendance records for a specific class and date
    const attendance = dbHelpers.getClassAttendanceForDate(parseInt(classId), date)
    return NextResponse.json(attendance)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { attendance } = await request.json()

    // Handle bulk attendance insertion/update
    if (Array.isArray(attendance)) {
      for (const record of attendance) {
        const { studentId, date, status, academicYear } = record
        dbHelpers.markAttendance(studentId, date, status, academicYear)
      }
    } else {
      // Handle single attendance record
      const { studentId, date, status, academicYear } = attendance
      dbHelpers.markAttendance(studentId, date, status, academicYear)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: "Failed to save attendance" }, { status: 500 })
  }
}
