import { type NextRequest, NextResponse } from "next/server"
import { dbHelpers } from "@/lib/database"
import { getSessionFromRequest } from "@/lib/auth"

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const subjects = dbHelpers.getAllSubjects()
    return NextResponse.json(subjects)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch subjects" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { name, code, fullMarks, passMarks } = await request.json()

    const result = dbHelpers.addSubject(name, code, fullMarks, passMarks)

    return NextResponse.json({ success: true, id: result.lastInsertRowid })
  } catch (error) {
    return NextResponse.json({ error: "Failed to add subject" }, { status: 500 })
  }
}
