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
    const academicYear = searchParams.get("academicYear") || "2024-2025"

    if (!classId) {
      return NextResponse.json({ error: "Class ID is required" }, { status: 400 })
    }

    // Get attendance summary for all students in a class
    const summary = dbHelpers.getClassAttendanceSummary(parseInt(classId), academicYear)
    return NextResponse.json(summary)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch attendance summary" }, { status: 500 })
  }
}
