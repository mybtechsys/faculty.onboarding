'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import type { CourseData } from '../../data/schema';
import type { SubjectData } from '@/app/dashboard/subjects/data/schema';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function CourseSubjectsPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.courseId as string;
  
  const [course, setCourse] = useState<CourseData | null>(null);
  const [subjects, setSubjects] = useState<SubjectData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourseWithSubjects = async () => {
      try {
        setIsLoading(true);
        // Fetch course details with subjects
        const response = await api.get(`/courses/${courseId}`);
        const courseData = response.data?.data || response.data;
        
        if (courseData) {
          setCourse(courseData);
          // Extract subjects from course
          const courseSubjects = courseData.subjects || [];
          setSubjects(courseSubjects);
        }
      } catch (error) {
        console.error('Failed to fetch course subjects:', error);
        toast.error('Failed to load course subjects');
      } finally {
        setIsLoading(false);
      }
    };

    if (courseId) {
      fetchCourseWithSubjects();
    }
  }, [courseId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-6 w-1/2" />
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/dashboard/courses')}
              className="mb-2"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Courses
            </Button>
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <BookOpen className="h-8 w-8" />
            Course Subjects
          </h1>
          {course && (
            <p className="text-muted-foreground">
              Viewing subjects for <span className="font-semibold">{course.name || course.code}</span>
            </p>
          )}
        </div>
      </div>

      {/* Course Details Card */}
      {course && (
        <div className="rounded-lg border p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Type</p>
              <p className="text-lg font-semibold">{course.type}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Year Level</p>
              <p className="text-lg font-semibold">{course.yearLevel || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Semester</p>
              <p className="text-lg font-semibold">{course.semester || '-'}</p>
            </div>
          </div>

          {/* Curriculum Information */}
          {course.curriculum && (
            <div className="pt-4 border-t">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold">Curriculum Information</h3>
                {course.curriculum.status && (
                  <Badge
                    variant={course.curriculum.status === 'ACTIVE' ? 'default' : 'secondary'}
                  >
                    {course.curriculum.status}
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Program</p>
                  <p className="text-base font-semibold">
                    {course.curriculum.program?.name || course.program?.name || '-'}
                  </p>
                  {course.curriculum.program?.shortName && (
                    <p className="text-sm text-muted-foreground">
                      ({course.curriculum.program.shortName})
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Effectivity</p>
                  <p className="text-base font-semibold">{course.curriculum.effectivity || '-'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Institute</p>
                  <p className="text-base font-semibold">
                    {course.curriculum.institute?.name || course.institute?.name || '-'}
                  </p>
                  {course.curriculum.institute?.shortName && (
                    <p className="text-sm text-muted-foreground">
                      ({course.curriculum.institute.shortName})
                    </p>
                  )}
                </div>
              </div>
              {course.curriculum.description && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-muted-foreground">Description</p>
                  <p className="text-base mt-1">{course.curriculum.description}</p>
                </div>
              )}
            </div>
          )}
          
          {/* Course Totals */}
          <div className="grid grid-cols-4 gap-4 pt-4 border-t">
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">Total Lecture</p>
              <p className="text-2xl font-bold">{course.totalLec || course.lec || 0}</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">Total Lab</p>
              <p className="text-2xl font-bold">{course.totalLab || course.lab || 0}</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">Total Prep</p>
              <p className="text-2xl font-bold">{course.totalPrep || course.prep || 0}</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">Total Units</p>
              <p className="text-2xl font-bold">{course.totalUnits || course.units || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Subjects Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="text-center">Lecture</TableHead>
              <TableHead className="text-center">Lab</TableHead>
              <TableHead className="text-center">Prep</TableHead>
              <TableHead className="text-center">Units</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subjects.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No subjects found for this course
                </TableCell>
              </TableRow>
            ) : (
              subjects.map((subject) => (
                <TableRow key={subject.id}>
                  <TableCell className="font-medium">{subject.code}</TableCell>
                  <TableCell>{subject.name}</TableCell>
                  <TableCell className="text-center">{subject.lec || 0}</TableCell>
                  <TableCell className="text-center">{subject.lab || 0}</TableCell>
                  <TableCell className="text-center">{subject.prep || 0}</TableCell>
                  <TableCell className="text-center">{subject.units || 0}</TableCell>
                  <TableCell>
                    <Badge
                      variant={subject.status === 'ACTIVE' ? 'default' : 'secondary'}
                    >
                      {subject.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Summary */}
      {subjects.length > 0 && (
        <div className="text-sm text-muted-foreground text-right">
          Total: {subjects.length} {subjects.length === 1 ? 'subject' : 'subjects'}
        </div>
      )}
    </div>
  );
}