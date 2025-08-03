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
    const classId = searchParams.get("classId")
    const examType = searchParams.get("examType") || "Final"
    const academicYear = searchParams.get("academicYear") || "2024-2025"

    if (!classId) {
      return NextResponse.json({ error: "Class ID is required" }, { status: 400 })
    }

    // Get class info
    const classes = dbHelpers.getAllClasses() as any[]
    const classInfo = classes.find((c: any) => c.id === parseInt(classId))
    if (!classInfo) {
      return NextResponse.json({ error: "Class not found" }, { status: 404 })
    }

    // Get all students and subjects
    const students = dbHelpers.getStudentsByClass(parseInt(classId)) as any[]
    const subjects = dbHelpers.getAllSubjects() as any[]

    // Calculate results for each student
    const results = students.map((student: any) => {
      const marks = dbHelpers.getStudentMarks(student.id, academicYear) as any[]
      const attendance = dbHelpers.getStudentAttendance(student.id, academicYear) as any

      const subjectMarks: { [key: string]: number } = {}
      let totalMarks = 0

      subjects.forEach((subject: any) => {
        const mark = marks.find((m: any) => m.subject_id === subject.id && m.exam_type === examType)
        const marksObtained = mark ? mark.marks_obtained : 0
        subjectMarks[subject.code] = marksObtained
        totalMarks += marksObtained
      })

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
        rank: 0
      }
    })

    // Sort by total marks and assign ranks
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

    // Generate HTML for PDF
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <title>Class Result Sheet - ${classInfo.name} ${classInfo.section}</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 15px;
                color: #333;
                font-size: 12px;
            }
            .header {
                text-align: center;
                border-bottom: 2px solid #333;
                padding-bottom: 15px;
                margin-bottom: 20px;
            }
            .school-name {
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 5px;
            }
            .result-title {
                font-size: 18px;
                font-weight: bold;
                margin-top: 8px;
            }
            .class-info {
                font-size: 14px;
                color: #666;
                margin-top: 5px;
            }
            .results-table {
                width: 100%;
                border-collapse: collapse;
                margin-bottom: 20px;
                font-size: 11px;
            }
            .results-table th,
            .results-table td {
                border: 1px solid #ddd;
                padding: 6px;
                text-align: center;
            }
            .results-table th {
                background-color: #f8f9fa;
                font-weight: bold;
                font-size: 10px;
            }
            .results-table td:nth-child(2),
            .results-table td:nth-child(3) {
                text-align: left;
            }
            .rank-1 { color: #ffd700; font-weight: bold; }
            .rank-2 { color: #c0c0c0; font-weight: bold; }
            .rank-3 { color: #cd7f32; font-weight: bold; }
            .grade-a { color: #28a745; font-weight: bold; }
            .grade-b { color: #007bff; font-weight: bold; }
            .grade-c { color: #ffc107; font-weight: bold; }
            .grade-d { color: #fd7e14; font-weight: bold; }
            .grade-f { color: #dc3545; font-weight: bold; }
            .footer {
                margin-top: 30px;
                text-align: center;
                font-size: 10px;
                color: #666;
            }
            .stats {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 15px;
                margin-bottom: 20px;
            }
            .stat-card {
                border: 1px solid #ddd;
                border-radius: 6px;
                padding: 10px;
                text-align: center;
            }
            .stat-value {
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 3px;
            }
            .stat-label {
                font-size: 10px;
                color: #666;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <div class="school-name">Shree Gyanodaya Residential Secondary School</div>
            <div class="result-title">CLASS RESULT SHEET</div>
            <div class="class-info">
                Class: ${classInfo.name} - ${classInfo.section} | ${examType} Exam | Academic Year: ${academicYear}
            </div>
        </div>

        <div class="stats">
            <div class="stat-card">
                <div class="stat-value">${results.length}</div>
                <div class="stat-label">Total Students</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${results.filter(r => r.percentage >= 40).length}</div>
                <div class="stat-label">Passed</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${results.filter(r => r.percentage < 40).length}</div>
                <div class="stat-label">Failed</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${results.length > 0 ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(1) : 0}%</div>
                <div class="stat-label">Class Average</div>
            </div>
        </div>

        <table class="results-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Roll No.</th>
                    <th>Student Name</th>
                    ${subjects.map((subject: any) => `<th>${subject.code}</th>`).join('')}
                    <th>Total</th>
                    <th>%</th>
                    <th>Grade</th>
                    <th>Attendance</th>
                </tr>
            </thead>
            <tbody>
                ${results.map((result: any) => `
                    <tr>
                        <td class="rank-${result.rank <= 3 ? result.rank : 'other'}">#${result.rank}</td>
                        <td><strong>${result.roll_number}</strong></td>
                        <td>${result.student_name}</td>
                        ${subjects.map((subject: any) => `<td>${result.subjects[subject.code] || '-'}</td>`).join('')}
                        <td><strong>${result.total_marks}</strong></td>
                        <td><strong>${result.percentage.toFixed(1)}%</strong></td>
                        <td class="grade-${result.grade.toLowerCase().replace('+', '')}">${result.grade}</td>
                        <td>${result.attendance_percentage.toFixed(1)}%</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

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
      landscape: true,
      printBackground: true,
      margin: {
        top: '15px',
        right: '15px',
        bottom: '15px',
        left: '15px'
      }
    })
    
    await browser.close()

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="class-result-${classInfo.name}-${classInfo.section}-${examType}-${academicYear}.pdf"`
      }
    })

  } catch (error) {
    console.error("Error generating class PDF:", error)
    return NextResponse.json({ error: "Failed to generate PDF" }, { status: 500 })
  }
}
