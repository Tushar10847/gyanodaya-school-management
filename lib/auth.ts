import type { NextRequest } from "next/server"
import { dbHelpers } from "./database"

export function verifyAdmin(username: string, password: string): boolean {
  const admin = dbHelpers.getAdmin(username)
  return admin && admin.password === password
}

export function getSessionFromRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Basic ")) {
    return null
  }

  const base64Credentials = authHeader.slice(6)
  const credentials = Buffer.from(base64Credentials, "base64").toString("ascii")
  const [username, password] = credentials.split(":")

  if (verifyAdmin(username, password)) {
    return { username }
  }

  return null
}
