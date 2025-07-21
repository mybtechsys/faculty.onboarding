"use client";

import { useState } from "react";
import { Plus, Download, FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useScheduleContext } from "../schedule-context";
import { ScheduleFormDialog } from "../dialogs/schedule-form-dialog";

export function ScheduleHeader() {
  const { config } = useScheduleContext();
  const [showAddDialog, setShowAddDialog] = useState(false);

  const handleExport = (format: 'pdf' | 'csv' | 'print') => {
    // TODO: Implement export functionality
    console.log(`Exporting as ${format}`);
  };

  return (
    <>
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{config.ui.title}</h2>
          {config.ui.subtitle && (
            <p className="text-muted-foreground">{config.ui.subtitle}</p>
          )}
        </div>

        <div className="flex gap-2">
          {config.features.allowExport && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleExport('pdf')}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Export as PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('csv')}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Export as CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('print')}>
                  <FileDown className="mr-2 h-4 w-4" />
                  Print
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {config.features.allowAdd && (
            <Button onClick={() => setShowAddDialog(true)} size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Schedule
            </Button>
          )}
        </div>
      </div>

      {/* Add Dialog */}
      {config.features.allowAdd && (
        <ScheduleFormDialog
          open={showAddDialog}
          onOpenChange={setShowAddDialog}
        />
      )}
    </>
  );
}