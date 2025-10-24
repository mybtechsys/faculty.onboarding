"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Plus, Upload, Download, ChevronDown } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SectionTable } from "./components/section-table";
import { AddSectionDialog } from "./components/add-section-dialog";
import { EditSectionDialog } from "./components/edit-section-dialog";
import { LinkProgramAdminDialog } from "./components/link-program-admin-dialog";
import {
  useSectionsPaginated,
  useCreateSection,
  useUpdateSection,
  useDeleteSection,
  useToggleSectionStatus,
  useExportSections,
} from "./hooks/use-sections";
import { useCurriculumList } from "./hooks/use-curriculum-list";
import type { SectionData } from "./data/schema";
import { PaginatedResponse } from "@/lib/types/pagination";

export default function SectionsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<SectionData | null>(
    null
  );
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string | null>(
    searchParams.get('curriculum') || null
  );

  // Fetch curriculum list for dropdown
  const { data: curriculums = [] } = useCurriculumList();

  // Function to update URL with curriculum parameter
  const updateURL = useCallback((curriculumId: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (curriculumId) {
      params.set('curriculum', curriculumId);
    } else {
      params.delete('curriculum');
    }
    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(url, { scroll: false });
  }, [pathname, router, searchParams]);

  // Listen for URL parameter changes
  useEffect(() => {
    const curriculumFromUrl = searchParams.get('curriculum');
    if (curriculumFromUrl !== selectedCurriculumId) {
      setSelectedCurriculumId(curriculumFromUrl);
    }
  }, [searchParams, selectedCurriculumId]);

  // React Query hooks - using paginated version
  // Send search query to backend for proper filtering
  const queryParams: any = {
    page: page,
    size: pageSize,
    sortBy,
    sortDirection,
    filters: {
      ...filters,
    },
  };

  // Add search query if present
  if (searchQuery && searchQuery.trim()) {
    queryParams.search = searchQuery.trim();
  }

  // Add curriculumId if it's not null
  if (selectedCurriculumId) {
    queryParams.curriculumId = selectedCurriculumId;
  }

  const {
    data: paginatedData,
    isLoading,
    error,
  } = useSectionsPaginated(queryParams);
  const createSectionMutation = useCreateSection();
  const updateSectionMutation = useUpdateSection();
  const deleteSectionMutation = useDeleteSection();
  const toggleStatusMutation = useToggleSectionStatus();
  const exportSections = useExportSections();

  // Handle error
  useEffect(() => {
    if (error) {
      toast.error("Failed to fetch sections");
      console.error("Error fetching sections:", error);
    }
  }, [error]);

  // Function to add a new section
  const handleAddSection = async (
    section: Omit<SectionData, "id" | "createdAt" | "updatedAt">
  ) => {
    try {
      await createSectionMutation.mutateAsync(section);
      setIsAddDialogOpen(false);
      toast.success("Section added successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to add section";
      toast.error(errorMessage);
      console.error("Error adding section:", error);
      // Don't close dialog on error so user can try again
    }
  };

  // Function to edit a section
  const handleEditSection = async (updatedSection: SectionData) => {
    try {
      // Transform the data to match backend expectations
      const { curriculum, ...sectionData } = updatedSection;
      
      await updateSectionMutation.mutateAsync({
        id: updatedSection.id,
        data: sectionData,
      });
      setIsEditDialogOpen(false);
      setSelectedSection(null);
      toast.success("Section updated successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to update section";
      toast.error(errorMessage);
      console.error("Error updating section:", error);
    }
  };

  // Function to toggle section status
  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Section status updated successfully");
      },
      onError: (error: any) => {
        const errorMessage = error.message || "Failed to update section status";
        toast.error(errorMessage);
      },
    });
  };

  // Function to open edit dialog
  const handleEdit = (section: SectionData) => {
    setSelectedSection(section);
    setIsEditDialogOpen(true);
  };

  // Function to delete a section
  const handleDeleteSection = async (id: string) => {
    try {
      await deleteSectionMutation.mutateAsync(id);
      toast.success("Section deleted successfully");
    } catch (error: any) {
      // Show specific error message from backend
      const errorMessage = error.message || "Failed to delete section";
      toast.error(errorMessage);
      console.error("Error deleting section:", error);
    }
  };

  // Handle filter changes
  const handleFilterChange = (newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPage(0); // Reset to first page when filters change
  };

  const handleCurriculumChange = useCallback((curriculumId: string | null) => {
    setSelectedCurriculumId(curriculumId);
    setPage(0); // Reset to first page when curriculum changes
    updateURL(curriculumId);
  }, [updateURL]);

  // Function to open link program admin dialog
  const handleLinkProgramAdmin = (section: SectionData) => {
    setSelectedSection(section);
    setIsLinkDialogOpen(true);
  };

  // Export handlers
  const handleExportCurrentPage = useCallback(() => {
    exportSections.exportCurrentPage({
      page,
      size: pageSize,
      sortBy,
      sortDirection,
      filters,
      search: searchQuery,
      curriculumId: selectedCurriculumId,
    });
  }, [exportSections, page, pageSize, sortBy, sortDirection, filters, searchQuery, selectedCurriculumId]);

  const handleExportAll = useCallback(() => {
    exportSections.exportAll({
      filters,
      search: searchQuery,
      curriculumId: selectedCurriculumId,
    });
  }, [exportSections, filters, searchQuery, selectedCurriculumId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sections</h1>
          <p className="text-muted-foreground">
            Manage your academic sections and their details.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportCurrentPage}>
                Export Current Page ({paginatedData?.content?.length || 0} records)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportAll}>
                Export All ({paginatedData?.totalElements || 0} records)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" onClick={() => router.push("/dashboard/sections/import")}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Import
          </Button>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Section
          </Button>
        </div>
      </div>
      <SectionTable
        paginatedData={
          paginatedData as PaginatedResponse<SectionData> | undefined
        }
        onEdit={handleEdit}
        onToggleStatus={handleToggleStatus}
        toggleStatusMutation={toggleStatusMutation}
        onDelete={handleDeleteSection}
        onLinkProgramAdmin={handleLinkProgramAdmin}
        isLoading={isLoading}
        onPageChange={(newPage) => setPage(newPage)}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPage(0); // Reset to first page when page size changes
        }}
        onSortChange={(newSortBy, newSortDirection) => {
          setSortBy(newSortBy);
          setSortDirection(newSortDirection);
        }}
        filters={filters}
        onFilterChange={handleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={(query) => {
          setSearchQuery(query);
          setPage(0); // Reset to first page when search changes
        }}
        curriculums={curriculums}
        selectedCurriculumId={selectedCurriculumId}
        onCurriculumChange={handleCurriculumChange}
      />
      <AddSectionDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddSection}
        isLoading={createSectionMutation.isPending}
      />
      {selectedSection && (
        <>
          <EditSectionDialog
            open={isEditDialogOpen}
            onOpenChange={setIsEditDialogOpen}
            section={selectedSection}
            onSave={handleEditSection}
            isLoading={updateSectionMutation.isPending}
          />
          <LinkProgramAdminDialog
            section={selectedSection}
            open={isLinkDialogOpen}
            onOpenChange={setIsLinkDialogOpen}
          />
        </>
      )}
    </div>
  );
}
