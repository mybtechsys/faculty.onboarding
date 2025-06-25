'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

interface ScheduleExportButtonProps {
  tableRef: React.RefObject<HTMLDivElement>;
  entityName: string;
  entityType: string;
}

export function ScheduleExportButton({
  tableRef,
  entityName,
  entityType,
}: ScheduleExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!tableRef.current) {
      toast.error('No schedule table found to export');
      return;
    }

    setIsExporting(true);

    try {
      // Dynamically import html2canvas
      const html2canvas = (await import('html2canvas')).default;

      const canvas = await html2canvas(tableRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const blob = await new Promise<Blob>((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob!);
        }, 'image/png');
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const timestamp = new Date().toISOString().split('T')[0];
      link.download = `${entityType.toLowerCase()}-schedule-${entityName
        .toLowerCase()
        .replace(/\s+/g, '-')}-${timestamp}.png`;
      link.href = url;
      link.click();

      window.URL.revokeObjectURL(url);
      toast.success('Schedule exported successfully');
    } catch (error) {
      console.error('Error exporting schedule:', error);
      toast.error('Failed to export schedule');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      variant="outline"
      className="gap-2"
    >
      <Download className="h-4 w-4" />
      {isExporting ? 'Exporting...' : 'Export as Image'}
    </Button>
  );
}