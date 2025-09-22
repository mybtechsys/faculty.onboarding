"use client";

import { useState } from "react";
import { Search, Calendar, Clock, MapPin, User, Book, Loader2, GraduationCap, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useSubjectWithSchedules } from "./hooks/use-subject-search";

export default function SearchSubjectPage() {
  const [searchCode, setSearchCode] = useState("");
  const [currentSearchCode, setCurrentSearchCode] = useState("");

  const {
    data,
    isLoading,
    error,
    refetch
  } = useSubjectWithSchedules(currentSearchCode, !!currentSearchCode);

  const subjects = data?.subjects || [];
  const schedulesBySubject = data?.schedulesBySubject || {};
  // For backward compatibility
  const subject = data?.subject || null;
  const schedules = data?.schedules || [];

  const handleSearch = () => {
    const trimmedCode = searchCode.trim();
    if (trimmedCode) {
      if (trimmedCode === currentSearchCode) {
        // If searching for same code, refetch
        refetch();
      } else {
        // If new code, update the search
        setCurrentSearchCode(trimmedCode);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    if (time.includes("AM") || time.includes("PM")) return time;
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ACTIVE":
      case "APPROVED":
        return "default";
      case "PENDING":
        return "secondary";
      case "INACTIVE":
      case "DRAFT":
        return "outline";
      default:
        return "secondary";
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Search Header */}
      <Card>
        <CardHeader>
          <CardTitle>Search Subject & Schedules</CardTitle>
          <CardDescription>
            Enter a subject code to find the subject details and all associated schedules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Enter subject code (e.g., CS101, MATH202)"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                onKeyPress={handleKeyPress}
                className="pl-10"
              />
            </div>
            <Button
              onClick={handleSearch}
              disabled={!searchCode.trim() || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            Error: {(error as Error).message}
          </AlertDescription>
        </Alert>
      )}

      {/* No Results */}
      {currentSearchCode && !isLoading && subjects.length === 0 && (
        <Alert>
          <AlertDescription>
            No subject found with code "{currentSearchCode}". Please check the code and try again.
          </AlertDescription>
        </Alert>
      )}

      {/* Multiple Subjects Table */}
      {subjects.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Found {subjects.length} Subjects with Code: {currentSearchCode}</CardTitle>
            <CardDescription>
              Multiple subjects have the same code in different curriculums
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Subject Name</th>
                    <th className="text-center p-2">Units</th>
                    <th className="text-center p-2">Lecture</th>
                    <th className="text-center p-2">Lab</th>
                    <th className="text-center p-2">Prep</th>
                    <th className="text-left p-2">Year/Semester</th>
                    <th className="text-center p-2">Status</th>
                    <th className="text-left p-2">Schedules</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subj, index) => {
                    const subjectSchedules = schedulesBySubject[subj.id] || [];
                    return (
                      <tr key={subj.id} className={`border-b ${index % 2 === 0 ? 'bg-muted/20' : ''}`}>
                        <td className="p-2">
                          <div className="font-medium">{subj.name}</div>
                          {subj.curriculumName && (
                            <div className="text-xs text-muted-foreground mt-1">{subj.curriculumName}</div>
                          )}
                        </td>
                        <td className="text-center p-2">{subj.units}</td>
                        <td className="text-center p-2">{subj.lec} hrs</td>
                        <td className="text-center p-2">{subj.lab} hrs</td>
                        <td className="text-center p-2">{subj.prep} hrs</td>
                        <td className="p-2">
                          <div className="text-sm">
                            {subj.yearLevel && (
                              <div>{subj.yearLevel.replace(/_/g, " ")}</div>
                            )}
                            {subj.semester && (
                              <div className="text-muted-foreground">{subj.semester.replace(/_/g, " ")}</div>
                            )}
                          </div>
                        </td>
                        <td className="text-center p-2">
                          <Badge variant={getStatusBadgeVariant(subj.status)}>
                            {subj.status}
                          </Badge>
                        </td>
                        <td className="p-2">
                          {subjectSchedules.length > 0 ? (
                            <div className="space-y-1">
                              <div className="text-sm font-medium">
                                {subjectSchedules.length} schedule{subjectSchedules.length > 1 ? 's' : ''}
                              </div>
                              {subjectSchedules.slice(0, 2).map((sched) => (
                                <div key={sched.id} className="text-xs text-muted-foreground">
                                  {sched.day} {formatTime(sched.timeFrom)}-{formatTime(sched.timeTo)}
                                  {sched.facultyName && ` • ${sched.facultyName}`}
                                </div>
                              ))}
                              {subjectSchedules.length > 2 && (
                                <div className="text-xs text-muted-foreground italic">
                                  +{subjectSchedules.length - 2} more
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-sm text-muted-foreground">No schedules</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Single Subject Details (when only one subject found) */}
      {subjects.length === 1 && subject && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl">{subject.name}</CardTitle>
                <CardDescription className="mt-2">
                  <span className="font-semibold">Code:</span> {subject.code}
                </CardDescription>
              </div>
              <Badge variant={getStatusBadgeVariant(subject.status)}>
                {subject.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {subject.description && (
              <div>
                <h4 className="font-semibold mb-1">Description</h4>
                <p className="text-sm text-muted-foreground">{subject.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-semibold">Units</p>
                <p className="text-lg">{subject.units || 0}</p>
              </div>
              <div>
                <p className="text-sm font-semibold">Lecture</p>
                <p className="text-lg">{subject.lec || 0} hrs</p>
              </div>
              <div>
                <p className="text-sm font-semibold">Laboratory</p>
                <p className="text-lg">{subject.lab || 0} hrs</p>
              </div>
              <div>
                <p className="text-sm font-semibold">Preparation</p>
                <p className="text-lg">{subject.prep || 0} hrs</p>
              </div>
            </div>

            {(subject.yearLevel || subject.semester) && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  {subject.yearLevel && (
                    <div>
                      <p className="text-sm font-semibold">Year Level</p>
                      <p className="text-sm text-muted-foreground">
                        {subject.yearLevel.replace(/_/g, " ")}
                      </p>
                    </div>
                  )}
                  {subject.semester && (
                    <div>
                      <p className="text-sm font-semibold">Semester</p>
                      <p className="text-sm text-muted-foreground">
                        {subject.semester.replace(/_/g, " ")}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            {subject.curriculumName && (
              <div>
                <p className="text-sm font-semibold">Curriculum</p>
                <p className="text-sm text-muted-foreground">{subject.curriculumName}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Schedules */}
      {subject && (
        <Card>
          <CardHeader>
            <CardTitle>Schedules</CardTitle>
            <CardDescription>
              {schedules.length > 0
                ? `Found ${schedules.length} schedule${schedules.length > 1 ? "s" : ""} for this subject`
                : "No schedules found for this subject"}
            </CardDescription>
          </CardHeader>
          {schedules.length > 0 ? (
            <CardContent>
              <div className="space-y-4">
                {schedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <Book className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">
                          {schedule.subjectName || subject.name}
                        </span>
                        {schedule.code && (
                          <Badge variant="outline" className="ml-2">
                            {schedule.code}
                          </Badge>
                        )}
                      </div>
                      <Badge variant={getStatusBadgeVariant(schedule.scheduleStatus)}>
                        {schedule.scheduleStatus}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                      {schedule.facultyName && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>{schedule.facultyName}</span>
                        </div>
                      )}

                      {schedule.roomName && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{schedule.roomName}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{schedule.day}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {formatTime(schedule.timeFrom)} - {formatTime(schedule.timeTo)}
                        </span>
                      </div>

                      {schedule.semester && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Semester:</span>
                          <span>{schedule.semester.replace(/_/g, " ")}</span>
                        </div>
                      )}

                      {schedule.academicYear && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Academic Year:</span>
                          <span>{schedule.academicYear}</span>
                        </div>
                      )}

                      {schedule.modality && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Modality:</span>
                          <span>{schedule.modality}</span>
                        </div>
                      )}

                      {schedule.studentGroup && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Group:</span>
                          <span>{schedule.studentGroup}</span>
                        </div>
                      )}

                      {schedule.sectionName && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Section:</span>
                          <span>{schedule.sectionName}</span>
                        </div>
                      )}

                      {(schedule as any).curriculumName && (
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Curriculum:</span>
                          <span>{(schedule as any).curriculumName}</span>
                        </div>
                      )}

                      {(schedule as any).programName && (
                        <div className="flex items-center gap-2">
                          <Book className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Program:</span>
                          <span>{(schedule as any).programName}</span>
                        </div>
                      )}

                      {(schedule as any).instituteName && (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Institute:</span>
                          <span>{(schedule as any).instituteName}</span>
                        </div>
                      )}
                    </div>

                    {schedule.isOverload && (
                      <div className="mt-3">
                        <Badge variant="destructive" className="text-xs">
                          OVERLOAD
                        </Badge>
                        {schedule.overloadWarning && (
                          <p className="text-xs text-destructive mt-1">
                            {schedule.overloadWarning}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          ) : (
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No schedules found</p>
                <p className="text-sm mt-2">This subject doesn't have any schedules yet.</p>
              </div>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}