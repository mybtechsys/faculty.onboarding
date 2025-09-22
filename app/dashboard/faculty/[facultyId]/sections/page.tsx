"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  Plus,
  MoreHorizontal,
  X
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useFacultyById } from "../../hooks/use-faculty";
import {
  useAvailableSections,
  useLinkedSections,
  useCreatedSections,
  useLinkSections,
  useUnlinkSection,
} from "../../hooks/use-section-linking";

interface Section {
  id: string;
  name: string;
  academicYear: string;
  semester: string;
  yearLevel: string;
  status?: string;
  curriculum?: {
    id: string;
    program: {
      id: string;
      name: string;
      code: string;
    };
    effectivity: string;
  };
}

export default function FacultySectionsPage() {
  const params = useParams();
  const router = useRouter();
  const facultyId = params.facultyId as string;

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);

  const { data: faculty, isLoading: loadingFaculty } = useFacultyById(facultyId);
  const { data: availableSections = [], isLoading: loadingAvailable } = useAvailableSections(facultyId);
  const { data: linkedSections = [], isLoading: loadingLinked, refetch: refetchLinked } = useLinkedSections(facultyId);
  const { data: createdSections = [], isLoading: loadingCreated, refetch: refetchCreated } = useCreatedSections(facultyId);
  const linkSectionsMutation = useLinkSections();
  const unlinkSectionMutation = useUnlinkSection();

  // For Program Administrators, show created sections instead of linked sections
  const isProgAdmin = faculty?.designation === "PROGRAM_ADMINISTRATOR";
  const sectionsToShow = isProgAdmin ? createdSections : linkedSections;
  const loadingSections = isProgAdmin ? loadingCreated : loadingLinked;

  // Get sections that are not yet linked
  const unlinkedSections = availableSections.filter(
    (section: Section) => !linkedSections.some((linked: Section) => linked.id === section.id)
  );

  const handleAddSection = async (sectionId: string) => {
    try {
      const currentLinkedIds = linkedSections.map((s: Section) => s.id);
      await linkSectionsMutation.mutateAsync({
        facultyId,
        sectionIds: [...currentLinkedIds, sectionId],
      });
      setIsAddMenuOpen(false);
      refetchLinked();
      toast.success("Section added successfully");
    } catch (error) {
      console.error("Failed to add section:", error);
    }
  };

  const handleRemoveSection = async (sectionId: string) => {
    try {
      await unlinkSectionMutation.mutateAsync({
        facultyId,
        sectionId,
      });
      refetchLinked();
    } catch (error) {
      console.error("Failed to remove section:", error);
    }
  };

  const getSemesterLabel = (semester: string) => {
    const labels: Record<string, string> = {
      FIRST_SEMESTER: "1st Semester",
      SECOND_SEMESTER: "2nd Semester",
      SUMMER: "Summer",
      INTERSESSION: "Intersession",
    };
    return labels[semester] || semester;
  };

  const getYearLevelLabel = (yearLevel: string) => {
    const labels: Record<string, string> = {
      FIRST_YEAR: "1st Year",
      SECOND_YEAR: "2nd Year",
      THIRD_YEAR: "3rd Year",
      FOURTH_YEAR: "4th Year",
      FIFTH_YEAR: "5th Year",
    };
    return labels[yearLevel] || yearLevel;
  };

  const getStatusVariant = (status?: string) => {
    switch (status) {
      case "ACTIVE":
        return "success";
      case "INACTIVE":
        return "secondary";
      default:
        return "default";
    }
  };

  const isLoading = loadingFaculty || loadingAvailable || loadingSections;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!faculty) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Faculty not found</h2>
          <Button onClick={() => router.push("/dashboard/faculty")} className="mt-4">
            Back to Faculty
          </Button>
        </div>
      </div>
    );
  }

  // Only show for PROGRAM_ADMINISTRATOR designation
  if (faculty.designation !== "PROGRAM_ADMINISTRATOR") {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold">Access Restricted</h2>
          <p className="text-muted-foreground mt-2">
            Section management is only available for Program Administrators
          </p>
          <Button onClick={() => router.push("/dashboard/faculty")} className="mt-4">
            Back to Faculty
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/dashboard/faculty")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Manage Sections</h1>
            <p className="text-muted-foreground">
              {faculty.name} - {faculty.email}
            </p>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                {isProgAdmin ? "Created Sections" : "Assigned Sections"}
              </CardTitle>
              <CardDescription>
                {isProgAdmin
                  ? "Sections created by this Program Administrator"
                  : "Sections assigned to this faculty member"}
              </CardDescription>
            </div>
            {!isProgAdmin && (
              <DropdownMenu open={isAddMenuOpen} onOpenChange={setIsAddMenuOpen}>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="sm"
                    disabled={unlinkedSections.length === 0}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Section
                  </Button>
                </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Available Sections</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {unlinkedSections.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground text-center">
                    No sections available to assign
                  </div>
                ) : (
                  <div className="max-h-[300px] overflow-y-auto">
                    {unlinkedSections.map((section: Section) => (
                      <DropdownMenuItem
                        key={section.id}
                        onClick={() => handleAddSection(section.id)}
                        className="flex flex-col items-start py-3"
                      >
                        <div className="font-medium">{section.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {section.curriculum?.program.name} • {section.academicYear} • {getSemesterLabel(section.semester)}
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {sectionsToShow.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">
                {isProgAdmin ? "No sections created" : "No sections assigned"}
              </h3>
              <p className="text-muted-foreground mt-2">
                {isProgAdmin
                  ? "This Program Administrator has not created any sections yet."
                  : unlinkedSections.length > 0
                  ? "Click the 'Add Section' button to assign sections to this faculty member."
                  : "No sections are available to assign at this time."}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Section Name</TableHead>
                    <TableHead>Academic Year</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Year Level</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sectionsToShow.map((section: Section) => (
                    <TableRow key={section.id}>
                      <TableCell className="font-medium">
                        {section.name}
                      </TableCell>
                      <TableCell>
                        {section.academicYear}
                      </TableCell>
                      <TableCell>
                        {getSemesterLabel(section.semester)}
                      </TableCell>
                      <TableCell>
                        {getYearLevelLabel(section.yearLevel)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(section.status)}>
                          {section.status || "ACTIVE"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}