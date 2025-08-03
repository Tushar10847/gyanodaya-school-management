import { type NextRequest, NextResponse } from "next/server"
import { dbHelpers } from "@/lib/database"
import { getSessionFromRequest } from "@/lib/auth"
import puppeteer from "puppeteer"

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

    // Get student report data (reuse logic from individual report API)
    const students = dbHelpers.getAllStudents() as any[]
    const student = students.find((s: any) => s.id === parseInt(studentId))
    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 })
    }

    const marks = dbHelpers.getStudentMarks(parseInt(studentId), academicYear) as any[]
    const subjects = dbHelpers.getAllSubjects() as any[]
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

    const totalMarks = subjectMarks.reduce((sum, subject) => sum + subject.marks_obtained, 0)
    const totalFullMarks = subjectMarks.reduce((sum, subject) => sum + subject.full_marks, 0)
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

    // Get class ranking
    const classStudents = dbHelpers.getStudentsByClass(student.class_id) as any[]
    const studentRanks = classStudents.map((s: any) => {
      const sMarks = dbHelpers.getStudentMarks(s.id, academicYear) as any[]
      const sTotal = sMarks
        .filter((m: any) => m.exam_type === examType)
        .reduce((sum: number, m: any) => sum + m.marks_obtained, 0)
      return { studentId: s.id, total: sTotal }
    }).sort((a: any, b: any) => b.total - a.total)

    const rank = studentRanks.findIndex((r: any) => r.studentId === parseInt(studentId)) + 1

    // Generate HTML for PDF
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Student Marksheet - ${student.name}</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 20px;
                color: #333;
            }
            .header {
                text-align: center;
                border-bottom: 2px solid #333;
                padding-bottom: 20px;
                margin-bottom: 30px;
            }
            .school-name {
                font-size: 24px;
                font-weight: bold;
                margin-bottom: 5px;
            }
            .marksheet-title {
                font-size: 20px;
                font-weight: bold;
                margin-top: 10px;
            }
            .exam-info {
                font-size: 14px;
                color: #666;
                margin-top: 5px;
            }
            .student-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                background-color: #f5f5f5;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 30px;
            }
            .info-item {
                margin-bottom: 10px;
            }
            .info-label {
                font-weight: bold;
                display: inline-block;
                width: 120px;
            }
            .marks-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 30px;
            }
            .marks-table th,
            .marks-table td {
                border: 1px solid #ddd;
                padding: 12px;
                text-align: left;
            }
            .marks-table th {
                background-color: #f8f9fa;
                font-weight: bold;
            }
            .marks-table td:nth-child(3),
            .marks-table td:nth-child(4),
            .marks-table td:nth-child(5) {
                text-align: center;
            }
            .pass {
                color: #28a745;
                font-weight: bold;
            }
            .fail {
                color: #dc3545;
                font-weight: bold;
            }
            .summary {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 20px;
                margin-bottom: 30px;
            }
            .summary-card {
                border: 1px solid #ddd;
                border-radius: 8px;
                padding: 20px;
                text-align: center;
            }
            .summary-value {
                font-size: 24px;
                font-weight: bold;
                margin-bottom: 5px;
            }
            .summary-label {
                font-size: 12px;
                color: #666;
            }
            .grade-a { color: #28a745; }
            .grade-b { color: #007bff; }
            .grade-c { color: #ffc107; }
            .grade-d { color: #fd7e14; }
            .grade-f { color: #dc3545; }
            .rank-1 { color: #ffd700; }
            .rank-2 { color: #c0c0c0; }
            .rank-3 { color: #cd7f32; }
            .footer {
                margin-top: 50px;
                text-align: center;
                font-size: 12px;
                color: #666;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <div class="school-name">Shree Gyanodaya Residential Secondary School</div>
            <div class="marksheet-title">STUDENT MARKSHEET</div>
            <div class="exam-info">Academic Year: ${academicYear} | Exam: ${examType}</div>
        </div>

        <div class="student-info">
            <div>
                <div class="info-item">
                    <span class="info-label">Student Name:</span> ${student.name}
                </div>
                <div class="info-item">
                    <span class="info-label">Class:</span> ${student.class_name} - ${student.section}
                </div>
            </div>
            <div>
                <div class="info-item">
                    <span class="info-label">Roll Number:</span> ${student.roll_number}
                </div>
                <div class="info-item">
                    <span class="info-label">Position:</span> <span class="rank-${rank <= 3 ? rank : 'other'}">#${rank}</span>
                </div>
            </div>
        </div>

        <table class="marks-table">
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Code</th>
                    <th>Full Marks</th>
                    <th>Pass Marks</th>
                    <th>Marks Obtained</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
                ${subjectMarks.map(subject => `
                    <tr>
                        <td>${subject.subject_name}</td>
                        <td>${subject.subject_code}</td>
                        <td>${subject.full_marks}</td>
                        <td>${subject.pass_marks}</td>
                        <td><strong>${subject.marks_obtained}</strong></td>
                        <td class="${subject.status.toLowerCase()}">${subject.status}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="summary">
            <div class="summary-card">
                <div class="summary-value">${totalMarks}</div>
                <div class="summary-label">Total Marks</div>
            </div>
            <div class="summary-card">
                <div class="summary-value">${percentage.toFixed(2)}%</div>
                <div class="summary-label">Percentage</div>
            </div>
            <div class="summary-card">
                <div class="summary-value grade-${getGrade(percentage).toLowerCase().replace('+', '')}">${getGrade(percentage)}</div>
                <div class="summary-label">Grade</div>
            </div>
            <div class="summary-card">
                <div class="summary-value">${(attendance?.attendance_percentage || 0).toFixed(1)}%</div>
                <div class="summary-label">Attendance</div>
            </div>
        </div>

        <div class="footer">
            Generated on ${new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            })}
        </div>
    </body>
    </html>
    `

    // Generate PDF using Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    })
    
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'networkidle0' })
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    })
    
    await browser.close()

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="marksheet-${student.name}-${examType}-${academicYear}.pdf"`
      }
    })

  } catch (error) {
    console.error("Error generating PDF:", error)
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 })
  }
}
