"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, Download, Printer, Trophy, User, Users } from "lucide-react"

interface Student {
  id: number
  roll_number: string
  name: string
  class_id: number
  class_name: string
  section: string
}

interface Subject {
  id: number
  name: string
  code: string
  full_marks: number
  pass_marks: number
}

interface Class {
  id: number
  name: string
  section: string
  academic_year: string
}

interface StudentReport {
  student_id: number
  student_name: string
  roll_number: string
  class_name: string
  section: string
  subjects: SubjectMark[]
  total_marks: number
  total_full_marks: number
  percentage: number
  grade: string
  rank: number
  attendance_percentage: number
  attendance_status: string
}

interface SubjectMark {
  subject_id: number
  subject_name: string
  subject_code: string
  full_marks: number
  pass_marks: number
  marks_obtained: number
  status: string
}

interface ClassResult {
  student_id: number
  student_name: string
  roll_number: string
  subjects: { [key: string]: number }
  total_marks: number
  percentage: number
  grade: string
  rank: number
  attendance_percentage: number
}

export default function ReportsManagement() {
  const [classes, setClasses] = useState<Class[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedStudent, setSelectedStudent] = useState<string>("")
  const [academicYear, setAcademicYear] = useState<string>("2024-2025")
  const [examType, setExamType] = useState<string>("Final")
  const [studentReport, setStudentReport] = useState<StudentReport | null>(null)
  const [classResults, setClassResults] = useState<ClassResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>("")
  const [activeTab, setActiveTab] = useState("individual")

  useEffect(() => {
    fetchClasses()
    fetchSubjects()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      fetchStudentsByClass(selectedClass)
    }
  }, [selectedClass])

  const getAuthHeaders = () => {
    const auth = localStorage.getItem("auth")
    return {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    }
  }

  const fetchClasses = async () => {
    try {
      const response = await fetch("/api/classes", {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setClasses(data)
      }
    } catch (error) {
      console.error("Failed to fetch classes:", error)
    }
  }

  const fetchSubjects = async () => {
    try {
      const response = await fetch("/api/subjects", {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setSubjects(data)
      }
    } catch (error) {
      console.error("Failed to fetch subjects:", error)
    }
  }

  const fetchStudentsByClass = async (classId: string) => {
    try {
      const response = await fetch(`/api/students?classId=${classId}`, {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setStudents(data)
      }
    } catch (error) {
      console.error("Failed to fetch students:", error)
    }
  }

  const generateIndividualReport = async () => {
    if (!selectedStudent) {
      setError("Please select a student")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/reports/individual?studentId=${selectedStudent}&examType=${examType}&academicYear=${academicYear}`, {
        headers: getAuthHeaders(),
      })

      if (response.ok) {
        const data = await response.json()
        setStudentReport(data)
      } else {
        setError("Failed to generate individual report")
      }
    } catch (error) {
      setError("Failed to generate individual report")
    } finally {
      setLoading(false)
    }
  }

  const generateClassReport = async () => {
    if (!selectedClass) {
      setError("Please select a class")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await fetch(`/api/reports/class?classId=${selectedClass}&examType=${examType}&academicYear=${academicYear}`, {
        headers: getAuthHeaders(),
      })

      if (response.ok) {
        const data = await response.json()
        setClassResults(data)
      } else {
        setError("Failed to generate class report")
      }
    } catch (error) {
      setError("Failed to generate class report")
    } finally {
      setLoading(false)
    }
  }

  const downloadPDF = async (type: 'individual' | 'class') => {
    try {
      let url = ''
      if (type === 'individual' && selectedStudent) {
        url = `/api/reports/pdf/individual?studentId=${selectedStudent}&examType=${examType}&academicYear=${academicYear}`
      } else if (type === 'class' && selectedClass) {
        url = `/api/reports/pdf/class?classId=${selectedClass}&examType=${examType}&academicYear=${academicYear}`
      }

      const response = await fetch(url, {
        headers: getAuthHeaders(),
      })

      if (response.ok) {
        const blob = await response.blob()
        const downloadUrl = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = downloadUrl
        a.download = `${type}-report-${Date.now()}.pdf`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(downloadUrl)
      } else {
        setError("Failed to download PDF")
      }
    } catch (error) {
      setError("Failed to download PDF")
    }
  }

  const printReport = () => {
    // Add comprehensive print-specific styles to hide everything except marksheet
    const printStyles = `
      @media print {
        /* Hide everything by default */
        body * {
          visibility: hidden !important;
        }
        
        /* Show only the print area and its children */
        .print-area,
        .print-area * {
          visibility: visible !important;
        }
        
        /* Position the print area at the top of the page */
        .print-area {
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 20px !important;
        }
        
        /* Hide navigation, sidebar, and other page elements */
        nav, .sidebar, .navigation, .menu, .header, .footer,
        .no-print, .tabs, .tab-content, .controls, .buttons {
          display: none !important;
          visibility: hidden !important;
        }
        
        /* Ensure the marksheet card takes full width */
        .print-area .card {
          box-shadow: none !important;
          border: none !important;
          margin: 0 !important;
          width: 100% !important;
        }
        
        /* Style the header */
        .print-header {
          text-align: center !important;
          border-bottom: 2px solid #333 !important;
          padding-bottom: 20px !important;
          margin-bottom: 30px !important;
        }
        
        .print-school-name {
          font-size: 24px !important;
          font-weight: bold !important;
          margin-bottom: 10px !important;
          color: #000 !important;
        }
        
        .print-marksheet-title {
          font-size: 20px !important;
          font-weight: bold !important;
          color: #000 !important;
        }
        
        /* Style student info section */
        .print-student-info {
          display: grid !important;
          grid-template-columns: 1fr 1fr !important;
          gap: 20px !important;
          background-color: #f5f5f5 !important;
          padding: 20px !important;
          border-radius: 8px !important;
          margin-bottom: 30px !important;
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
        
        /* Style the marks table */
        .print-table {
          width: 100% !important;
          border-collapse: collapse !important;
          margin-bottom: 30px !important;
        }
        
        .print-table th,
        .print-table td {
          border: 1px solid #333 !important;
          padding: 12px !important;
          text-align: left !important;
          color: #000 !important;
        }
        
        .print-table th {
          background-color: #f8f9fa !important;
          font-weight: bold !important;
          -webkit-print-color-adjust: exact !important;
          color-adjust: exact !important;
        }
        
        /* Style summary cards */
        .print-summary {
          display: grid !important;
          grid-template-columns: repeat(4, 1fr) !important;
          gap: 20px !important;
          margin-bottom: 30px !important;
        }
        
        .print-summary-card {
          border: 1px solid #333 !important;
          border-radius: 8px !important;
          padding: 20px !important;
          text-align: center !important;
        }
        
        /* Style footer */
        .print-footer {
          margin-top: 50px !important;
          text-align: center !important;
          font-size: 12px !important;
          color: #666 !important;
        }
        
        /* Ensure proper text colors */
        .print-area h1, .print-area h2, .print-area h3,
        .print-area p, .print-area div, .print-area span {
          color: #000 !important;
        }
        
        /* Hide any remaining UI elements */
        .lucide, .icon, button, .btn {
          display: none !important;
        }
        
        /* Remove page margins */
        @page {
          margin: 0.5in;
        }
        
        body {
          margin: 0 !important;
          padding: 0 !important;
        }
      }
    `
    
    // Create and add the print styles
    const styleElement = document.createElement('style')
    styleElement.id = 'print-styles'
    styleElement.innerHTML = printStyles
    document.head.appendChild(styleElement)
    
    // Print the document
    window.print()
    
    // Remove the styles after printing (with a longer delay to ensure printing is complete)
    setTimeout(() => {
      const existingStyle = document.getElementById('print-styles')
      if (existingStyle) {
        document.head.removeChild(existingStyle)
      }
    }, 2000)
  }

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': return 'text-green-600 font-bold'
      case 'A': return 'text-green-500 font-bold'
      case 'B+': return 'text-blue-600 font-bold'
      case 'B': return 'text-blue-500 font-bold'
      case 'C+': return 'text-yellow-600 font-bold'
      case 'C': return 'text-yellow-500 font-bold'
      case 'D': return 'text-orange-500 font-bold'
      case 'F': return 'text-red-500 font-bold'
      default: return 'text-gray-500'
    }
  }

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-500 font-bold' // Gold
    if (rank === 2) return 'text-gray-400 font-bold'   // Silver
    if (rank === 3) return 'text-orange-600 font-bold' // Bronze
    return 'text-gray-600'
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Reports Management</span>
          </CardTitle>
          <CardDescription>
            Generate comprehensive academic reports with rankings and export options
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="individual" className="flex items-center space-x-2">
                <User className="h-4 w-4" />
                <span>Individual Report</span>
              </TabsTrigger>
              <TabsTrigger value="class" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Class Report</span>
              </TabsTrigger>
              <TabsTrigger value="ranking" className="flex items-center space-x-2">
                <Trophy className="h-4 w-4" />
                <span>Position Ranking</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="individual" className="space-y-6">
              {/* Individual Report Controls */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="class">Select Class</Label>
                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id.toString()}>
                          {cls.name} - {cls.section}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="student">Select Student</Label>
                  <Select value={selectedStudent} onValueChange={setSelectedStudent} disabled={!selectedClass}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem key={student.id} value={student.id.toString()}>
                          {student.roll_number} - {student.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="examType">Exam Type</Label>
                  <Select value={examType} onValueChange={setExamType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Final">Final Exam</SelectItem>
                      <SelectItem value="Midterm">Midterm Exam</SelectItem>
                      <SelectItem value="Unit Test">Unit Test</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="academicYear">Academic Year</Label>
                  <Select value={academicYear} onValueChange={setAcademicYear}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2024-2025">2024-2025</SelectItem>
                      <SelectItem value="2023-2024">2023-2024</SelectItem>
                      <SelectItem value="2022-2023">2022-2023</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex space-x-2 no-print">
                <Button onClick={generateIndividualReport} disabled={loading}>
                  {loading ? "Generating..." : "Generate Report"}
                </Button>
                {studentReport && (
                  <>
                    <Button variant="outline" onClick={() => downloadPDF('individual')}>
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button variant="outline" onClick={printReport}>
                      <Printer className="h-4 w-4 mr-2" />
                      Print Marksheet
                    </Button>
                  </>
                )}
              </div>

              {/* Individual Report Display */}
              {studentReport && (
                <div className="print-area">
                  <Card className="print:shadow-none">
                    <CardHeader className="text-center border-b print-header">
                      <CardTitle className="text-2xl print-marksheet-title">STUDENT MARKSHEET</CardTitle>
                      <CardDescription className="text-lg print-school-name">
                        Shree Gyanodaya Residential Secondary School
                      </CardDescription>
                      <div className="text-sm text-muted-foreground">
                        Academic Year: {academicYear} | Exam: {examType}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-6">
                      {/* Student Information */}
                      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg print-student-info">
                        <div>
                          <strong>Student Name:</strong> {studentReport.student_name}
                        </div>
                        <div>
                          <strong>Roll Number:</strong> {studentReport.roll_number}
                        </div>
                        <div>
                          <strong>Class:</strong> {studentReport.class_name} - {studentReport.section}
                        </div>
                        <div>
                          <strong>Position:</strong> <span className={getRankColor(studentReport.rank)}>#{studentReport.rank}</span>
                        </div>
                      </div>

                      {/* Subject-wise Marks */}
                      <Table className="print-table">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Subject</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead>Full Marks</TableHead>
                            <TableHead>Pass Marks</TableHead>
                            <TableHead>Marks Obtained</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {studentReport.subjects.map((subject) => (
                            <TableRow key={subject.subject_id}>
                              <TableCell className="font-medium">{subject.subject_name}</TableCell>
                              <TableCell>{subject.subject_code}</TableCell>
                              <TableCell>{subject.full_marks}</TableCell>
                              <TableCell>{subject.pass_marks}</TableCell>
                              <TableCell className="font-bold">{subject.marks_obtained}</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  subject.status === 'Pass' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                }`}>
                                  {subject.status}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      {/* Summary */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print-summary">
                        <Card className="print-summary-card">
                          <CardContent className="pt-6 text-center">
                            <div className="text-2xl font-bold">{studentReport.total_marks}</div>
                            <p className="text-xs text-muted-foreground">Total Marks</p>
                          </CardContent>
                        </Card>
                        <Card className="print-summary-card">
                          <CardContent className="pt-6 text-center">
                            <div className="text-2xl font-bold">{studentReport.percentage.toFixed(2)}%</div>
                            <p className="text-xs text-muted-foreground">Percentage</p>
                          </CardContent>
                        </Card>
                        <Card className="print-summary-card">
                          <CardContent className="pt-6 text-center">
                            <div className={`text-2xl font-bold ${getGradeColor(studentReport.grade)}`}>{studentReport.grade}</div>
                            <p className="text-xs text-muted-foreground">Grade</p>
                          </CardContent>
                        </Card>
                        <Card className="print-summary-card">
                          <CardContent className="pt-6 text-center">
                            <div className="text-2xl font-bold">{studentReport.attendance_percentage.toFixed(1)}%</div>
                            <p className="text-xs text-muted-foreground">Attendance</p>
                          </CardContent>
                        </Card>
                      </div>
                      
                      <div className="print-footer">
                        Generated on {new Date().toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>

            <TabsContent value="class" className="space-y-6">
              {/* Class Report Controls */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="classReport">Select Class</Label>
                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id.toString()}>
                          {cls.name} - {cls.section}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="examTypeClass">Exam Type</Label>
                  <Select value={examType} onValueChange={setExamType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Final">Final Exam</SelectItem>
                      <SelectItem value="Midterm">Midterm Exam</SelectItem>
                      <SelectItem value="Unit Test">Unit Test</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="academicYearClass">Academic Year</Label>
                  <Select value={academicYear} onValueChange={setAcademicYear}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2024-2025">2024-2025</SelectItem>
                      <SelectItem value="2023-2024">2023-2024</SelectItem>
                      <SelectItem value="2022-2023">2022-2023</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button onClick={generateClassReport} disabled={loading}>
                  {loading ? "Generating..." : "Generate Class Report"}
                </Button>
                {classResults.length > 0 && (
                  <>
                    <Button variant="outline" onClick={() => downloadPDF('class')}>
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button variant="outline" onClick={printReport}>
                      <Printer className="h-4 w-4 mr-2" />
                      Print
                    </Button>
                  </>
                )}
              </div>

              {/* Class Results Display */}
              {classResults.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Class Result Sheet</CardTitle>
                    <CardDescription>
                      Class: {classes.find(c => c.id.toString() === selectedClass)?.name} - {classes.find(c => c.id.toString() === selectedClass)?.section} | 
                      {examType} Exam | Academic Year: {academicYear}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Rank</TableHead>
                          <TableHead>Roll No.</TableHead>
                          <TableHead>Student Name</TableHead>
                          {subjects.map((subject) => (
                            <TableHead key={subject.id} className="text-center">{subject.code}</TableHead>
                          ))}
                          <TableHead>Total</TableHead>
                          <TableHead>%</TableHead>
                          <TableHead>Grade</TableHead>
                          <TableHead>Attendance</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {classResults.map((result) => (
                          <TableRow key={result.student_id}>
                            <TableCell className={`font-bold ${getRankColor(result.rank)}`}>#{result.rank}</TableCell>
                            <TableCell className="font-medium">{result.roll_number}</TableCell>
                            <TableCell>{result.student_name}</TableCell>
                            {subjects.map((subject) => (
                              <TableCell key={subject.id} className="text-center">
                                {result.subjects[subject.code] || '-'}
                              </TableCell>
                            ))}
                            <TableCell className="font-bold">{result.total_marks}</TableCell>
                            <TableCell className="font-bold">{result.percentage.toFixed(1)}%</TableCell>
                            <TableCell className={getGradeColor(result.grade)}>{result.grade}</TableCell>
                            <TableCell>{result.attendance_percentage.toFixed(1)}%</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="ranking" className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-4">Position Rankings</h3>
                <p className="text-muted-foreground mb-6">
                  Generate class reports to view position rankings based on total marks and GPA
                </p>
                {classResults.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-center space-x-2">
                        <Trophy className="h-5 w-5" />
                        <span>Top Performers</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {classResults.slice(0, 3).map((result, index) => {
                          const medals = ['🥇', '🥈', '🥉']
                          const colors = ['bg-yellow-50 border-yellow-200', 'bg-gray-50 border-gray-200', 'bg-orange-50 border-orange-200']
                          
                          return (
                            <Card key={result.student_id} className={`${colors[index]} border-2`}>
                              <CardContent className="pt-6 text-center">
                                <div className="text-4xl mb-2">{medals[index]}</div>
                                <div className="font-bold text-lg">{result.student_name}</div>
                                <div className="text-sm text-muted-foreground mb-2">Roll: {result.roll_number}</div>
                                <div className="text-2xl font-bold">{result.percentage.toFixed(1)}%</div>
                                <div className={`text-lg font-bold ${getGradeColor(result.grade)}`}>{result.grade}</div>
                              </CardContent>
                            </Card>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
