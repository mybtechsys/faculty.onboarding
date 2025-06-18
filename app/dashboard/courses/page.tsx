"use client"

import { useState } from "react"
import { BookOpen, Calendar, GraduationCap, Info } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

// Define the Curriculum type
interface Curriculum {
  id: string
  program: string
  effectivity: string
  status: "active" | "inactive"
}

// Sample curricula data
const curricula: Curriculum[] = [
  {
    id: "CUR001",
    program: "Computer Science",
    effectivity: "2023-2024",
    status: "active",
  },
  {
    id: "CUR002",
    program: "Master of Business Administration",
    effectivity: "2022-2023",
    status: "active",
  },
  {
    id: "CUR003",
    program: "Medicine",
    effectivity: "2023-2024",
    status: "active",
  },
  {
    id: "CUR004",
    program: "Juris Doctor",
    effectivity: "2021-2022",
    status: "active",
  },
  {
    id: "CUR005",
    program: "Psychology",
    effectivity: "2022-2023",
    status: "active",
  },
]

// Sample courses for each curriculum
const coursesByCurriculum: Record<string, { code: string; name: string; units: number }[]> = {
  CUR001: [
    { code: "CS101", name: "Introduction to Computer Science", units: 3 },
    { code: "CS201", name: "Data Structures and Algorithms", units: 4 },
    { code: "CS301", name: "Database Systems", units: 3 },
    { code: "CS401", name: "Artificial Intelligence", units: 4 },
  ],
  CUR002: [
    { code: "MBA101", name: "Principles of Management", units: 3 },
    { code: "MBA201", name: "Financial Accounting", units: 3 },
    { code: "MBA301", name: "Marketing Management", units: 3 },
    { code: "MBA401", name: "Strategic Management", units: 3 },
  ],
  CUR003: [
    { code: "MED101", name: "Human Anatomy", units: 4 },
    { code: "MED201", name: "Physiology", units: 4 },
    { code: "MED301", name: "Pathology", units: 4 },
    { code: "MED401", name: "Clinical Medicine", units: 5 },
  ],
  CUR004: [
    { code: "LAW101", name: "Constitutional Law", units: 3 },
    { code: "LAW201", name: "Criminal Law", units: 3 },
    { code: "LAW301", name: "Civil Procedure", units: 3 },
    { code: "LAW401", name: "Legal Ethics", units: 2 },
  ],
  CUR005: [
    { code: "PSY101", name: "Introduction to Psychology", units: 3 },
    { code: "PSY201", name: "Developmental Psychology", units: 3 },
    { code: "PSY301", name: "Abnormal Psychology", units: 3 },
    { code: "PSY401", name: "Clinical Psychology", units: 4 },
  ],
}

export default function CoursesPage() {
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("")

  // Get active curricula only
  const activeCurricula = curricula.filter((curriculum) => curriculum.status === "active")

  // Get courses for selected curriculum
  const courses = selectedCurriculum ? coursesByCurriculum[selectedCurriculum] || [] : []

  // Get curriculum details
  const curriculumDetails = curricula.find((c) => c.id === selectedCurriculum)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Courses</h1>
        <p className="text-muted-foreground">View courses based on selected curriculum.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Curriculum</CardTitle>
          <CardDescription>Choose a curriculum to view its courses</CardDescription>
        </CardHeader>
        <CardContent>
          <Select onValueChange={setSelectedCurriculum} value={selectedCurriculum}>
            <SelectTrigger className="w-full sm:w-[300px]">
              <SelectValue placeholder="Select a curriculum" />
            </SelectTrigger>
            <SelectContent>
              {activeCurricula.map((curriculum) => (
                <SelectItem key={curriculum.id} value={curriculum.id}>
                  {curriculum.program} ({curriculum.effectivity})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedCurriculum && curriculumDetails && (
        <>
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Curriculum Information</AlertTitle>
            <AlertDescription>
              Viewing courses for {curriculumDetails.program} curriculum, effective {curriculumDetails.effectivity}
            </AlertDescription>
          </Alert>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Program</CardTitle>
                <GraduationCap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{curriculumDetails.program}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Effectivity</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{curriculumDetails.effectivity}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Courses</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{courses.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Units</CardTitle>
                <Info className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{courses.reduce((total, course) => total + course.units, 0)}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Course List</CardTitle>
              <CardDescription>Courses included in this curriculum</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="py-3 px-4 text-left font-medium">Code</th>
                      <th className="py-3 px-4 text-left font-medium">Name</th>
                      <th className="py-3 px-4 text-center font-medium">Units</th>
                      <th className="py-3 px-4 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => (
                      <tr key={course.code} className="border-b">
                        <td className="py-3 px-4 font-medium">{course.code}</td>
                        <td className="py-3 px-4">{course.name}</td>
                        <td className="py-3 px-4 text-center">{course.units}</td>
                        <td className="py-3 px-4 text-right">
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!selectedCurriculum && (
        <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed">
          <div className="flex flex-col items-center text-center">
            <GraduationCap className="h-10 w-10 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold">No Curriculum Selected</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-xs">
              Please select a curriculum from the dropdown above to view its courses.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
