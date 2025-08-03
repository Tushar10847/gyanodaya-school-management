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
    
    let students
    if (classId) {
      students = dbHelpers.getStudentsByClass(parseInt(classId))
    } else {
      students = dbHelpers.getAllStudents()
    }
    
    return NextResponse.json(students)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { rollNumber, name, classId, dateOfBirth, address, phone, email, guardianName, guardianPhone } =
      await request.json()

    const result = dbHelpers.addStudent(
      rollNumber,
      name,
      classId,
      dateOfBirth,
      address,
      phone,
      email,
      guardianName,
      guardianPhone,
    )

    return NextResponse.json({ success: true, id: result.lastInsertRowid })
  } catch (error) {
    return NextResponse.json({ error: "Failed to add student" }, { status: 500 })
  }
}
