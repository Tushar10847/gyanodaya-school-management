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
import { Save, Calculator, FileText } from "lucide-react"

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

interface Mark {
  subject_id: number
  marks_obtained: number
  subject_name: string
  full_marks: number
  pass_marks: number
}

export default function MarksManagement() {
  const [classes, setClasses] = useState<Class[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedStudent, setSelectedStudent] = useState<string>("")
  const [marks, setMarks] = useState<{ [key: number]: number }>({})
  const [existingMarks, setExistingMarks] = useState<Mark[]>([])
  const [examType, setExamType] = useState<string>("Final")
  const [academicYear, setAcademicYear] = useState<string>("2024-2025")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState<string>("")

  useEffect(() => {
    fetchClasses()
    fetchSubjects()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      fetchStudentsByClass(selectedClass)
    }
  }, [selectedClass])

  useEffect(() => {
    if (selectedStudent) {
      fetchStudentMarks(selectedStudent)
    }
  }, [selectedStudent, examType, academicYear])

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

  const fetchStudentMarks = async (studentId: string) => {
    try {
      const response = await fetch(`/api/marks?studentId=${studentId}&examType=${examType}&academicYear=${academicYear}`, {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setExistingMarks(data)
        
        // Pre-populate marks form with existing data
        const marksMap: { [key: number]: number } = {}
        data.forEach((mark: Mark) => {
          marksMap[mark.subject_id] = mark.marks_obtained
        })
        setMarks(marksMap)
      }
    } catch (error) {
      console.error("Failed to fetch student marks:", error)
    }
  }

  const handleMarkChange = (subjectId: number, value: string) => {
    const numValue = parseFloat(value) || 0
    const subject = subjects.find(s => s.id === subjectId)
    
    if (subject && numValue > subject.full_marks) {
      setError(`Marks for ${subject.name} cannot exceed ${subject.full_marks}`)
      return
    }
    
    setError("")
    setMarks(prev => ({ ...prev, [subjectId]: numValue }))
  }

  const calculateTotalMarks = () => {
    return Object.values(marks).reduce((sum, mark) => sum + mark, 0)
  }

  const calculateTotalFullMarks = () => {
    return subjects.reduce((sum, subject) => {
      if (marks[subject.id] !== undefined) {
        return sum + subject.full_marks
      }
      return sum
    }, 0)
  }

  const calculatePercentage = () => {
    const total = calculateTotalMarks()
    const fullMarks = calculateTotalFullMarks()
    return fullMarks > 0 ? ((total / fullMarks) * 100).toFixed(2) : "0.00"
  }

  const calculateGPA = () => {
    const percentage = parseFloat(calculatePercentage())
    if (percentage >= 90) return "A+"
    if (percentage >= 80) return "A"
    if (percentage >= 70) return "B+"
    if (percentage >= 60) return "B"
    if (percentage >= 50) return "C+"
    if (percentage >= 40) return "C"
    if (percentage >= 32) return "D"
    return "F"
  }

  const handleSaveMarks = async () => {
    if (!selectedStudent) {
      setError("Please select a student")
      return
    }

    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const marksData = Object.entries(marks).map(([subjectId, marksObtained]) => ({
        studentId: parseInt(selectedStudent),
        subjectId: parseInt(subjectId),
        marksObtained,
        examType,
        academicYear,
      }))

      const response = await fetch("/api/marks", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ marks: marksData }),
      })

      if (response.ok) {
        setSuccess("Marks saved successfully!")
        fetchStudentMarks(selectedStudent)
      } else {
        setError("Failed to save marks")
      }
    } catch (error) {
      setError("Failed to save marks")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calculator className="h-5 w-5" />
            <span>Marks Management</span>
          </CardTitle>
          <CardDescription>
            Enter and manage student marks for different subjects and exams
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Selection Controls */}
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
                  <SelectItem value="Assignment">Assignment</SelectItem>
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

          {/* Alerts */}
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert>
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {/* Marks Entry Table */}
          {selectedStudent && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Enter Marks</CardTitle>
                <CardDescription>
                  Student: {students.find(s => s.id.toString() === selectedStudent)?.name} | 
                  Roll No: {students.find(s => s.id.toString() === selectedStudent)?.roll_number}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Subject Code</TableHead>
                      <TableHead>Full Marks</TableHead>
                      <TableHead>Pass Marks</TableHead>
                      <TableHead>Marks Obtained</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjects.map((subject) => {
                      const obtainedMarks = marks[subject.id] || 0
                      const isPassed = obtainedMarks >= subject.pass_marks
                      
                      return (
                        <TableRow key={subject.id}>
                          <TableCell className="font-medium">{subject.name}</TableCell>
                          <TableCell>{subject.code}</TableCell>
                          <TableCell>{subject.full_marks}</TableCell>
                          <TableCell>{subject.pass_marks}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min="0"
                              max={subject.full_marks}
                              value={marks[subject.id] || ""}
                              onChange={(e) => handleMarkChange(subject.id, e.target.value)}
                              className="w-20"
                            />
                          </TableCell>
                          <TableCell>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              isPassed ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}>
                              {isPassed ? "Pass" : "Fail"}
                            </span>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>

                {/* Summary */}
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold">{calculateTotalMarks()}</div>
                      <p className="text-xs text-muted-foreground">Total Marks</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold">{calculateTotalFullMarks()}</div>
                      <p className="text-xs text-muted-foreground">Full Marks</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold">{calculatePercentage()}%</div>
                      <p className="text-xs text-muted-foreground">Percentage</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-2xl font-bold">{calculateGPA()}</div>
                      <p className="text-xs text-muted-foreground">Grade</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="flex justify-end space-x-2 mt-6">
                  <Button onClick={handleSaveMarks} disabled={loading}>
                    <Save className="h-4 w-4 mr-2" />
                    {loading ? "Saving..." : "Save Marks"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
