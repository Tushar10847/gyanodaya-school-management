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
import { Calendar, Save, Users, BarChart3 } from "lucide-react"

interface Student {
  id: number
  roll_number: string
  name: string
  class_id: number
  class_name: string
  section: string
}

interface Class {
  id: number
  name: string
  section: string
  academic_year: string
}

interface AttendanceRecord {
  student_id: number
  date: string
  status: 'Present' | 'Absent' | 'Late'
  student_name: string
  roll_number: string
}

interface AttendanceSummary {
  student_id: number
  student_name: string
  roll_number: string
  total_days: number
  present_days: number
  absent_days: number
  late_days: number
  attendance_percentage: number
}

export default function AttendanceManagement() {
  const [classes, setClasses] = useState<Class[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0])
  const [attendance, setAttendance] = useState<{ [key: number]: 'Present' | 'Absent' | 'Late' }>({})
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary[]>([])
  const [academicYear, setAcademicYear] = useState<string>("2024-2025")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState<string>("")
  const [activeTab, setActiveTab] = useState("mark")

  useEffect(() => {
    fetchClasses()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      fetchStudentsByClass(selectedClass)
    }
  }, [selectedClass])

  useEffect(() => {
    if (selectedClass && selectedDate) {
      fetchAttendanceForDate(selectedClass, selectedDate)
    }
  }, [selectedClass, selectedDate])

  useEffect(() => {
    if (selectedClass && activeTab === "summary") {
      fetchAttendanceSummary(selectedClass)
    }
  }, [selectedClass, activeTab, academicYear])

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

  const fetchStudentsByClass = async (classId: string) => {
    try {
      const response = await fetch(`/api/students?classId=${classId}`, {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setStudents(data)
        
        // Initialize attendance with default 'Present' status
        const defaultAttendance: { [key: number]: 'Present' | 'Absent' | 'Late' } = {}
        data.forEach((student: Student) => {
          defaultAttendance[student.id] = 'Present'
        })
        setAttendance(defaultAttendance)
      }
    } catch (error) {
      console.error("Failed to fetch students:", error)
    }
  }

  const fetchAttendanceForDate = async (classId: string, date: string) => {
    try {
      const response = await fetch(`/api/attendance?classId=${classId}&date=${date}`, {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setAttendanceRecords(data)
        
        // Update attendance state with existing records
        const existingAttendance: { [key: number]: 'Present' | 'Absent' | 'Late' } = {}
        data.forEach((record: AttendanceRecord) => {
          existingAttendance[record.student_id] = record.status
        })
        
        // Merge with default attendance for students not yet marked
        const updatedAttendance = { ...attendance }
        Object.keys(existingAttendance).forEach(studentId => {
          updatedAttendance[parseInt(studentId)] = existingAttendance[parseInt(studentId)]
        })
        setAttendance(updatedAttendance)
      }
    } catch (error) {
      console.error("Failed to fetch attendance:", error)
    }
  }

  const fetchAttendanceSummary = async (classId: string) => {
    try {
      const response = await fetch(`/api/attendance/summary?classId=${classId}&academicYear=${academicYear}`, {
        headers: getAuthHeaders(),
      })
      if (response.ok) {
        const data = await response.json()
        setAttendanceSummary(data)
      }
    } catch (error) {
      console.error("Failed to fetch attendance summary:", error)
    }
  }

  const handleAttendanceChange = (studentId: number, status: 'Present' | 'Absent' | 'Late') => {
    setAttendance(prev => ({ ...prev, [studentId]: status }))
  }

  const handleSaveAttendance = async () => {
    if (!selectedClass || !selectedDate) {
      setError("Please select class and date")
      return
    }

    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const attendanceData = Object.entries(attendance).map(([studentId, status]) => ({
        studentId: parseInt(studentId),
        date: selectedDate,
        status,
        academicYear,
      }))

      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ attendance: attendanceData }),
      })

      if (response.ok) {
        setSuccess("Attendance saved successfully!")
        fetchAttendanceForDate(selectedClass, selectedDate)
      } else {
        setError("Failed to save attendance")
      }
    } catch (error) {
      setError("Failed to save attendance")
    } finally {
      setLoading(false)
    }
  }

  const markAllPresent = () => {
    const allPresent: { [key: number]: 'Present' | 'Absent' | 'Late' } = {}
    students.forEach(student => {
      allPresent[student.id] = 'Present'
    })
    setAttendance(allPresent)
  }

  const markAllAbsent = () => {
    const allAbsent: { [key: number]: 'Present' | 'Absent' | 'Late' } = {}
    students.forEach(student => {
      allAbsent[student.id] = 'Absent'
    })
    setAttendance(allAbsent)
  }

  const getStatusColor = (status: 'Present' | 'Absent' | 'Late') => {
    switch (status) {
      case 'Present': return 'bg-green-100 text-green-800'
      case 'Absent': return 'bg-red-100 text-red-800'
      case 'Late': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Attendance Management</span>
          </CardTitle>
          <CardDescription>
            Track and manage student attendance with date and class selection
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="mark" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Mark Attendance</span>
              </TabsTrigger>
              <TabsTrigger value="summary" className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4" />
                <span>Attendance Summary</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mark" className="space-y-6">
              {/* Selection Controls */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                  <Label htmlFor="date">Select Date</Label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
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

              {/* Attendance Marking */}
              {selectedClass && students.length > 0 && (
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-lg">Mark Attendance</CardTitle>
                        <CardDescription>
                          Class: {classes.find(c => c.id.toString() === selectedClass)?.name} - {classes.find(c => c.id.toString() === selectedClass)?.section} | 
                          Date: {new Date(selectedDate).toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={markAllPresent}>
                          Mark All Present
                        </Button>
                        <Button variant="outline" size="sm" onClick={markAllAbsent}>
                          Mark All Absent
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Roll No.</TableHead>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {students.map((student) => {
                          const status = attendance[student.id] || 'Present'
                          
                          return (
                            <TableRow key={student.id}>
                              <TableCell className="font-medium">{student.roll_number}</TableCell>
                              <TableCell>{student.name}</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(status)}`}>
                                  {status}
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="flex space-x-1">
                                  <Button
                                    variant={status === 'Present' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => handleAttendanceChange(student.id, 'Present')}
                                  >
                                    Present
                                  </Button>
                                  <Button
                                    variant={status === 'Absent' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => handleAttendanceChange(student.id, 'Absent')}
                                  >
                                    Absent
                                  </Button>
                                  <Button
                                    variant={status === 'Late' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => handleAttendanceChange(student.id, 'Late')}
                                  >
                                    Late
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>

                    <div className="flex justify-end space-x-2 mt-6">
                      <Button onClick={handleSaveAttendance} disabled={loading}>
                        <Save className="h-4 w-4 mr-2" />
                        {loading ? "Saving..." : "Save Attendance"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="summary" className="space-y-6">
              {/* Summary Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="summaryClass">Select Class</Label>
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
                  <Label htmlFor="summaryYear">Academic Year</Label>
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

              {/* Attendance Summary */}
              {selectedClass && attendanceSummary.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Attendance Summary</CardTitle>
                    <CardDescription>
                      Class: {classes.find(c => c.id.toString() === selectedClass)?.name} - {classes.find(c => c.id.toString() === selectedClass)?.section} | 
                      Academic Year: {academicYear}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Roll No.</TableHead>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Total Days</TableHead>
                          <TableHead>Present</TableHead>
                          <TableHead>Absent</TableHead>
                          <TableHead>Late</TableHead>
                          <TableHead>Attendance %</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {attendanceSummary.map((summary) => {
                          const attendancePercentage = summary.attendance_percentage || 0
                          const isGoodAttendance = attendancePercentage >= 75
                          
                          return (
                            <TableRow key={summary.student_id}>
                              <TableCell className="font-medium">{summary.roll_number}</TableCell>
                              <TableCell>{summary.student_name}</TableCell>
                              <TableCell>{summary.total_days}</TableCell>
                              <TableCell>{summary.present_days}</TableCell>
                              <TableCell>{summary.absent_days}</TableCell>
                              <TableCell>{summary.late_days}</TableCell>
                              <TableCell className="font-medium">{attendancePercentage.toFixed(1)}%</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  isGoodAttendance ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                }`}>
                                  {isGoodAttendance ? "Good" : "Poor"}
                                </span>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
