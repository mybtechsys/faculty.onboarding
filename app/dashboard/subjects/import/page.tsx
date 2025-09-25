'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  ArrowLeft,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle,
  XCircle,
  Download,
  ChevronRight,
  FileSpreadsheet,
  Info,
  Search,
  Sparkles,
  FileCheck,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useCurriculumList } from '@/app/dashboard/sections/hooks/use-curriculum-list';
import { useCheckSubjectCodes, useBulkImportSubjects, useSubjectsByCurriculum } from '../hooks/use-subjects';
import { toast } from 'sonner';
import type { CurriculumData } from '@/lib/types/api';
import { motion, AnimatePresence } from 'framer-motion';

interface ParsedSubject {
  code: string;
  name: string;
  description?: string;
  yearLevel: string;
  semester: string;
  units: number;
  lec: number;
  lab: number;
  prep: number;
  status?: string;
  isValid?: boolean;
  errors?: string[];
  isDuplicate?: boolean;
  row?: number;
}

const YEAR_LEVELS = [
  'FIRST_YEAR',
  'SECOND_YEAR',
  'THIRD_YEAR',
  'FOURTH_YEAR',
  'FIFTH_YEAR',
  'GRADE_11',
  'GRADE_12',
];

const SEMESTERS = ['FIRST_SEMESTER', 'SECOND_SEMESTER', 'SUMMER'];

const steps = [
  {
    id: 1,
    title: 'Configure',
    subtitle: 'Select curriculum & upload',
    icon: FileText
  },
  {
    id: 2,
    title: 'Review',
    subtitle: 'Check parsed data',
    icon: Search
  },
  {
    id: 3,
    title: 'Validate',
    subtitle: 'Verify against database',
    icon: FileCheck
  },
  {
    id: 4,
    title: 'Import',
    subtitle: 'Complete the process',
    icon: Sparkles
  },
];

export default function SubjectImportPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>(
    searchParams.get('curriculum') || ''
  );
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedSubject[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importedCount, setImportedCount] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const { data: curriculums = [], isLoading: isLoadingCurriculums } = useCurriculumList();
  const checkCodes = useCheckSubjectCodes();
  const bulkImport = useBulkImportSubjects();

  // Fetch existing subjects for selected curriculum
  const { data: existingSubjects = [], isLoading: isLoadingSubjects } = useSubjectsByCurriculum(
    selectedCurriculumId,
    { enabled: !!selectedCurriculumId }
  );

  // Update URL when curriculum changes
  const handleCurriculumChange = useCallback((curriculumId: string) => {
    setSelectedCurriculumId(curriculumId);

    // Update URL with curriculum parameter
    const params = new URLSearchParams(searchParams.toString());
    if (curriculumId) {
      params.set('curriculum', curriculumId);
      // Don't auto-advance steps - wait for CSV upload
    } else {
      params.delete('curriculum');
    }
    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;
    router.replace(url, { scroll: false });
  }, [searchParams, pathname, router]);

  // Effect to handle URL parameter on mount
  useEffect(() => {
    const curriculumFromUrl = searchParams.get('curriculum');
    if (curriculumFromUrl && curriculumFromUrl !== selectedCurriculumId) {
      // Check if curriculum exists in the list
      if (curriculums?.some(c => c.id === curriculumFromUrl)) {
        setSelectedCurriculumId(curriculumFromUrl);
        // Stay on step 1 - don't auto-advance until CSV is uploaded
      }
    }
  }, [searchParams, curriculums]);

  // Helper function to get curriculum display name
  const getCurriculumDisplayName = (curriculum: CurriculumData) => {
    if (!curriculum) return '';
    const programName = curriculum.program?.name || curriculum.programName || '';
    const effectivity = curriculum.effectivity || '';
    const code = curriculum.code || '';

    if (programName && effectivity) {
      return `${programName} - ${code} (${effectivity})`;
    } else if (programName) {
      return `${programName} - ${code}`;
    }
    return code || curriculum.name || '';
  };

  // Prepare curriculum options for Combobox
  const curriculumOptions: ComboboxOption[] = React.useMemo(() => {
    return curriculums.map((curriculum) => ({
      value: curriculum.id,
      label: getCurriculumDisplayName(curriculum),
      programName: curriculum.program?.name || '',
      effectivity: curriculum.effectivity || '',
      code: curriculum.code || '',
    }));
  }, [curriculums]);

  const validSubjects = useMemo(() =>
    parsedData.filter(s => s.isValid && !s.isDuplicate),
    [parsedData]
  );

  const invalidSubjects = useMemo(() =>
    parsedData.filter(s => !s.isValid || s.isDuplicate),
    [parsedData]
  );

  const duplicateSubjects = useMemo(() =>
    parsedData.filter(s => s.isDuplicate),
    [parsedData]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      parseCSV(selectedFile);
    } else {
      toast.error('Please select a valid CSV file');
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type === 'text/csv') {
      setFile(droppedFile);
      parseCSV(droppedFile);
    } else {
      toast.error('Please drop a valid CSV file');
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  // Function to parse CSV line handling quoted values and special characters
  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    // Handle tab-separated values as well as comma-separated
    const delimiter = line.includes('\t') && !line.includes('","') ? '\t' : ',';

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const nextChar = line[i + 1];
      const prevChar = i > 0 ? line[i - 1] : '';

      if (char === '"') {
        if (!inQuotes && (prevChar === '' || prevChar === delimiter)) {
          // Start of quoted field
          inQuotes = true;
        } else if (inQuotes && nextChar === '"') {
          // Escaped quote within field
          current += '"';
          i++; // Skip next quote
        } else if (inQuotes && (nextChar === delimiter || nextChar === undefined)) {
          // End of quoted field
          inQuotes = false;
        } else if (!inQuotes) {
          // Quote is part of the content in an unquoted field
          current += char;
        }
      } else if (char === delimiter && !inQuotes) {
        // End of field
        result.push(current.trim());
        current = '';
      } else {
        // Regular character
        current += char;
      }
    }

    // Push the last field
    result.push(current.trim());

    return result;
  };

  const parseCSV = async (file: File) => {
    try {
      const text = await file.text();
      // Normalize line endings and handle potential Windows/Mac/Unix differences
      const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

      // Parse CSV properly handling multi-line quoted fields
      const lines: string[] = [];
      let currentLine = '';
      let inQuotes = false;

      for (const rawLine of normalizedText.split('\n')) {
        if (!currentLine && !rawLine.trim()) continue; // Skip empty lines

        // Count quotes in the line to determine if we're in a multi-line field
        const quoteCount = (rawLine.match(/"/g) || []).length;

        if (!inQuotes && quoteCount % 2 === 0) {
          // Even number of quotes or no quotes - complete line
          lines.push(rawLine);
        } else if (!inQuotes && quoteCount % 2 === 1) {
          // Odd number of quotes - start of multi-line field
          currentLine = rawLine;
          inQuotes = true;
        } else if (inQuotes && quoteCount % 2 === 1) {
          // Odd number of quotes while in quotes - end of multi-line field
          currentLine += ' ' + rawLine; // Join with space instead of newline
          lines.push(currentLine);
          currentLine = '';
          inQuotes = false;
        } else {
          // Continue multi-line field
          currentLine += ' ' + rawLine; // Join with space instead of newline
        }
      }

      // Add any remaining line
      if (currentLine) {
        lines.push(currentLine);
      }

      const filteredLines = lines.filter(line => line.trim());

      if (filteredLines.length < 2) {
        toast.error('CSV file is empty or invalid');
        return;
      }

      const headers = parseCSVLine(filteredLines[0].toLowerCase().replace(/\s+/g, ' '));

      // Check for required columns
      const requiredColumns = ['code', 'name', 'year level', 'semester', 'no of units', 'lecture hours', 'laboratory hours'];
      const optionalColumns = ['preparatory hours', 'prep', 'description', 'status'];
      const missingHeaders = requiredColumns.filter(col => !headers.includes(col));

      if (missingHeaders.length > 0) {
        toast.error(`Missing required columns: ${missingHeaders.join(', ')}`);
        return;
      }

      // Check for optional columns and provide warnings
      const missingOptional = optionalColumns.filter(col => !headers.includes(col));
      if (missingOptional.includes('preparatory hours') && missingOptional.includes('prep')) {
        console.warn('PREPARATORY HOURS column not found, defaulting to 0 for all subjects');
      }

      const data: ParsedSubject[] = [];

      for (let i = 1; i < filteredLines.length; i++) {
        if (!filteredLines[i].trim()) continue; // Skip empty lines

        const values = parseCSVLine(filteredLines[i]);
        const subject: ParsedSubject = {
          code: '',
          name: '',
          description: '',
          yearLevel: '',
          semester: '',
          units: 0,
          lec: 0,
          lab: 0,
          prep: 0,
          status: 'ACTIVE',
          errors: [],
          isValid: true,
          row: i + 1,
        };

        headers.forEach((header, index) => {
          const value = values[index] || '';
          const normalizedHeader = header.toLowerCase().trim();

          // Skip empty headers (can happen with trailing tabs)
          if (!normalizedHeader) return;

          switch (normalizedHeader) {
            case 'code':
              // Also clean code from any line breaks
              subject.code = value.replace(/\n/g, '').replace(/\r/g, '').trim().toUpperCase();
              break;
            case 'name':
              // Preserve the full name including any parentheses with prerequisites
              // Remove ALL line breaks (\n) within the name and normalize spaces
              subject.name = value.replace(/\n/g, ' ').replace(/\r/g, ' ').replace(/\s+/g, ' ').trim();
              break;
            case 'year level':
              subject.yearLevel = normalizeYearLevel(value);
              break;
            case 'semester':
              subject.semester = normalizeSemester(value);
              break;
            case 'description':
              // Remove ALL line breaks (\n and \r) and normalize spaces
              subject.description = value.replace(/\n/g, ' ').replace(/\r/g, ' ').replace(/\s+/g, ' ').trim();
              break;
            case 'no of units':
              subject.units = parseInt(value) || 0;
              break;
            case 'status':
              subject.status = value.toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
              break;
            case 'lecture hours':
              subject.lec = parseInt(value) || 0;
              break;
            case 'laboratory hours':
              subject.lab = parseInt(value) || 0;
              break;
            case 'preparatory hours':
            case 'prep':
              subject.prep = parseInt(value) || 0;
              break;
          }
        });

        // Validate the subject
        const errors: string[] = [];
        if (!subject.code) errors.push('Code is required');
        if (!subject.name) errors.push('Name is required');

        // Additional validation for subject names that might be too long
        if (subject.name && subject.name.length > 255) {
          errors.push('Name is too long (max 255 characters)');
        }
        if (!subject.yearLevel || !YEAR_LEVELS.includes(subject.yearLevel)) {
          errors.push('Invalid year level');
        }
        if (!subject.semester || !SEMESTERS.includes(subject.semester)) {
          errors.push('Invalid semester');
        }
        if (subject.units <= 0) errors.push('Units must be greater than 0');
        if (subject.lec < 0) errors.push('Lecture hours cannot be negative');
        if (subject.lab < 0) errors.push('Lab hours cannot be negative');
        if (subject.prep < 0) errors.push('Prep hours cannot be negative');

        subject.errors = errors;
        subject.isValid = errors.length === 0;
        data.push(subject);
      }

      setParsedData(data);
      if (data.length > 0) {
        setCurrentStep(2);
        toast.success(`Successfully parsed ${data.length} subjects from CSV`);
      }
    } catch (error) {
      toast.error('Error parsing CSV file');
      console.error(error);
    }
  };

  const normalizeYearLevel = (value: string): string => {
    const upperValue = value.toUpperCase();

    // Check for Grade 11 and Grade 12 first (before generic number checks)
    if (upperValue.includes('GRADE') && upperValue.includes('11')) return 'GRADE_11';
    if (upperValue.includes('GRADE') && upperValue.includes('12')) return 'GRADE_12';

    // For backward compatibility, also check for G11, G12, etc.
    if (upperValue === 'G11' || upperValue === 'GRADE_11') return 'GRADE_11';
    if (upperValue === 'G12' || upperValue === 'GRADE_12') return 'GRADE_12';

    const normalized = upperValue.replace(/[^A-Z0-9]/g, '_');

    // Check for year levels (only if not Grade 11/12)
    if (normalized.includes('FIRST') || (normalized === '1' || normalized === '1ST')) return 'FIRST_YEAR';
    if (normalized.includes('SECOND') || (normalized === '2' || normalized === '2ND')) return 'SECOND_YEAR';
    if (normalized.includes('THIRD') || (normalized === '3' || normalized === '3RD')) return 'THIRD_YEAR';
    if (normalized.includes('FOURTH') || (normalized === '4' || normalized === '4TH')) return 'FOURTH_YEAR';
    if (normalized.includes('FIFTH') || (normalized === '5' || normalized === '5TH')) return 'FIFTH_YEAR';

    // Default to FIRST_YEAR if unrecognized
    console.warn(`Unrecognized year level: "${value}", defaulting to FIRST_YEAR`);
    return 'FIRST_YEAR';
  };

  const normalizeSemester = (value: string): string => {
    const normalized = value.toUpperCase().replace(/[^A-Z]/g, '');

    if (normalized.includes('FIRST') || normalized === '1ST') return 'FIRST_SEMESTER';
    if (normalized.includes('SECOND') || normalized === '2ND') return 'SECOND_SEMESTER';
    if (normalized.includes('SUMMER')) return 'SUMMER';

    return value.toUpperCase().replace(/\s+/g, '_');
  };

  const validateCodes = async () => {
    if (!selectedCurriculumId) {
      toast.error('Please select a curriculum first');
      return;
    }

    setIsValidating(true);
    try {
      const codes = parsedData.map(s => s.code);
      const duplicates = await checkCodes.mutateAsync({
        curriculumId: selectedCurriculumId,
        codes,
      });

      const updatedData = parsedData.map(subject => ({
        ...subject,
        isDuplicate: duplicates.includes(subject.code),
        errors: duplicates.includes(subject.code)
          ? [...(subject.errors || []), 'Subject code already exists']
          : subject.errors,
        isValid: subject.isValid && !duplicates.includes(subject.code),
      }));

      setParsedData(updatedData);
      setCurrentStep(3);
      toast.success('Validation complete!');
    } catch (error) {
      console.error('Error validating codes:', error);
      toast.error('Failed to validate subject codes');
    } finally {
      setIsValidating(false);
    }
  };

  const handleImport = async () => {
    if (!selectedCurriculumId || validSubjects.length === 0) {
      toast.error('No valid subjects to import');
      return;
    }

    setCurrentStep(4);
    setImportProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setImportProgress(prev => Math.min(prev + 10, 90));
    }, 200);

    try {
      const result = await bulkImport.mutateAsync({
        curriculumId: selectedCurriculumId,
        subjects: validSubjects.map(s => ({
          code: s.code,
          name: s.name,
          description: s.description || '',
          yearLevel: s.yearLevel,
          semester: s.semester,
          units: s.units,
          lec: s.lec,
          lab: s.lab,
          prep: s.prep,
          status: s.status as 'ACTIVE' | 'INACTIVE',
        })),
      });

      clearInterval(progressInterval);
      setImportedCount(result.length);
      setImportProgress(100);
      toast.success(`Successfully imported ${result.length} subjects`);

      // Redirect after a short delay, preserving curriculum parameter
      setTimeout(() => {
        const params = searchParams.get('curriculum')
          ? `?curriculum=${searchParams.get('curriculum')}`
          : '';
        router.push(`/dashboard/subjects${params}`);
      }, 2000);
    } catch (error: any) {
      clearInterval(progressInterval);
      toast.error(error.message || 'Failed to import subjects');
      setCurrentStep(3);
    }
  };

  const downloadTemplate = () => {
    const csvContent =
      'CODE,NAME,YEAR LEVEL,SEMESTER,DESCRIPTION,NO OF UNITS,STATUS,LECTURE HOURS,LABORATORY HOURS,PREPARATORY HOURS\n' +
      'CC101,Introduction to Computing,FIRST YEAR,FIRST SEMESTER,,3,ACTIVE,2,3,0\n' +
      'CC102,Computer Programming 1,FIRST YEAR,FIRST SEMESTER,Basic programming concepts,3,ACTIVE,2,3,0\n' +
      'CC103,"Computer Programming2 (Pre:CC102)",FIRST YEAR,SECOND SEMESTER,Advanced programming,3,ACTIVE,2,3,0\n' +
      'STS101,"Science, Technology and Society",FIRST YEAR,FIRST SEMESTER,,3,ACTIVE,3,0,0\n' +
      'CC104,"Data Structures and Algorithms (Pre:CC102/CC103)",SECOND YEAR,FIRST SEMESTER,,3,ACTIVE,2,3,0\n' +
      'CC105,"Information Management (Pre: CC103)",SECOND YEAR,SECOND SEMESTER,,3,ACTIVE,2,2,1\n' +
      'ORALCOM,Oral Communication in Context,Grade 11,FIRST SEMESTER,Core subject for Grade 11,4,ACTIVE,3,0,0\n' +
      'GENMATH,General Mathematics,Grade 11,FIRST SEMESTER,Mathematics for Grade 11,4,ACTIVE,4,0,0\n' +
      'READWRIT,Reading and Writing Skills,Grade 12,FIRST SEMESTER,Core subject for Grade 12,4,ACTIVE,3,0,0\n' +
      'ENG101,Purposive Communication,FIRST YEAR,SECOND SEMESTER,,3,ACTIVE,3,0,0';

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'subjects_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const resetImport = () => {
    // Keep the curriculum selected, just reset the import process
    setCurrentStep(1);
    setFile(null);
    setParsedData([]);
    setImportProgress(0);
    setImportedCount(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Modern Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const params = searchParams.get('curriculum')
                    ? `?curriculum=${searchParams.get('curriculum')}`
                    : '';
                  router.push(`/dashboard/subjects${params}`);
                }}
                className="hover:bg-primary/10"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Import Subjects
                </h1>
                <p className="text-sm text-muted-foreground">
                  Bulk import subjects from CSV file
                </p>
              </div>
            </div>
            <Badge variant="outline" className="px-3 py-1.5 text-sm font-medium">
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              CSV Import
            </Badge>
          </div>
        </div>
      </div>

      {/* Progress Steps - Enhanced Design */}
      <div className="container mx-auto px-6 py-8">
        <div className="flex justify-between max-w-4xl mx-auto mb-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;

            return (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300',
                      isActive && 'bg-primary text-primary-foreground shadow-lg shadow-primary/25',
                      isCompleted && 'bg-primary/20 text-primary',
                      !isActive && !isCompleted && 'bg-muted text-muted-foreground'
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-6 w-6" />
                    ) : (
                      <Icon className="h-6 w-6" />
                    )}
                  </motion.div>
                  <div className="mt-2 text-center">
                    <p className={cn(
                      'text-sm font-medium transition-colors',
                      isActive && 'text-foreground',
                      !isActive && 'text-muted-foreground'
                    )}>
                      {step.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {step.subtitle}
                    </p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={cn(
                    'h-0.5 flex-1 mx-2 mt-[-1.5rem] transition-all',
                    currentStep > step.id ? 'bg-primary' : 'bg-muted'
                  )} />
                )}
              </div>
            );
          })}
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-5xl mx-auto grid gap-6 lg:grid-cols-2"
            >
              {/* Curriculum Selection Card */}
              <Card className="border-2 hover:shadow-lg transition-shadow">
                <CardHeader className="bg-gradient-to-br from-primary/5 to-primary/10">
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5 text-primary" />
                    Select Curriculum
                  </CardTitle>
                  <CardDescription>
                    Choose the curriculum where subjects will be imported
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="curriculum">Curriculum</Label>
                      <Combobox
                        options={curriculumOptions}
                        value={selectedCurriculumId}
                        onValueChange={handleCurriculumChange}
                        placeholder={isLoadingCurriculums ? "Loading curriculums..." : "Search and select curriculum"}
                        searchPlaceholder="Type to search..."
                        emptyText="No curriculum found"
                        disabled={isLoadingCurriculums}
                        className="w-full"
                      />
                    </div>

                    {selectedCurriculumId && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="overflow-hidden space-y-3"
                      >
                        {/* Curriculum Info Card */}
                        <Card className="border-blue-200 bg-gradient-to-br from-blue-50/50 to-blue-100/30 dark:from-blue-950/10 dark:to-blue-900/5">
                          <CardContent className="pt-4 pb-4">
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                                  Selected Curriculum
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {getCurriculumDisplayName(curriculums.find(c => c.id === selectedCurriculumId) || {} as CurriculumData)}
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-2">
                                  {isLoadingSubjects ? (
                                    <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                                  ) : (
                                    <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                                  )}
                                  <span className="text-2xl font-bold text-blue-900 dark:text-blue-300">
                                    {existingSubjects.length}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                  Existing subjects
                                </p>
                              </div>
                            </div>
                            {existingSubjects.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-blue-200/50">
                                <div className="flex flex-wrap gap-2 text-xs">
                                  <Badge variant="outline" className="border-blue-300 text-blue-700 dark:text-blue-400">
                                    Active: {existingSubjects.filter(s => s.status === 'ACTIVE').length}
                                  </Badge>
                                  <Badge variant="outline" className="border-gray-300">
                                    Inactive: {existingSubjects.filter(s => s.status !== 'ACTIVE').length}
                                  </Badge>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>

                        <Alert className="border-green-200 bg-green-50 dark:bg-green-950/20">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <AlertDescription className="text-green-700 dark:text-green-400">
                            Curriculum selected. You can now upload your CSV file.
                          </AlertDescription>
                        </Alert>
                      </motion.div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* File Upload Card */}
              <Card className="border-2 hover:shadow-lg transition-shadow">
                <CardHeader className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10">
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-blue-600" />
                    Upload CSV File
                  </CardTitle>
                  <CardDescription>
                    Upload your subjects data in CSV format
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div
                      className={cn(
                        'relative rounded-lg border-2 border-dashed p-8 text-center transition-all',
                        isDragging && 'border-primary bg-primary/5 scale-[1.02]',
                        selectedCurriculumId
                          ? 'border-muted-foreground/25 hover:border-primary hover:bg-primary/5 cursor-pointer'
                          : 'border-muted opacity-50 cursor-not-allowed'
                      )}
                      onDragOver={selectedCurriculumId ? handleDragOver : undefined}
                      onDragLeave={selectedCurriculumId ? handleDragLeave : undefined}
                      onDrop={selectedCurriculumId ? handleDrop : undefined}
                    >
                      <input
                        id="file-upload"
                        type="file"
                        accept=".csv"
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={!selectedCurriculumId}
                      />
                      <label
                        htmlFor="file-upload"
                        className={cn(
                          "flex flex-col items-center gap-2",
                          !selectedCurriculumId && "pointer-events-none"
                        )}
                      >
                        <div className="p-3 rounded-full bg-primary/10">
                          <Upload className="h-8 w-8 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium">
                            {isDragging ? 'Drop your file here' : 'Click to upload or drag and drop'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            CSV files only • Max 5MB
                          </p>
                        </div>
                      </label>

                      {file && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-md"
                        >
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">{file.name}</span>
                        </motion.div>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={downloadTemplate}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download CSV Template
                    </Button>

                    <Alert className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
                      <Info className="h-4 w-4 text-blue-600" />
                      <AlertTitle className="text-sm">Required Columns</AlertTitle>
                      <AlertDescription className="space-y-2">
                        <div className="text-xs mt-1">
                          CODE, NAME, YEAR LEVEL, SEMESTER, DESCRIPTION, NO OF UNITS, STATUS, LECTURE HOURS, LABORATORY HOURS, PREPARATORY HOURS
                        </div>
                        <div className="text-xs mt-2 p-2 bg-amber-50 dark:bg-amber-950/30 rounded-md">
                          <strong>Tips for special characters:</strong>
                          <ul className="mt-1 space-y-0.5">
                            <li>• Use quotes for names with commas: "Science, Technology and Society"</li>
                            <li>• Prerequisites are preserved: "Data Structures (Pre:CC102/CC103)"</li>
                            <li>• Multi-line names: Join them in one line when creating CSV</li>
                          </ul>
                        </div>
                      </AlertDescription>
                    </Alert>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-6xl mx-auto"
            >
              <Card className="border-2">
                <CardHeader className="bg-gradient-to-br from-primary/5 to-primary/10">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Review Parsed Data</CardTitle>
                        <CardDescription className="mt-1">
                          {parsedData.length} subjects found • Review before validation
                        </CardDescription>
                      </div>
                      <div className="flex gap-3">
                        <Badge variant="outline" className="px-3 py-1">
                          <CheckCircle className="mr-1.5 h-3.5 w-3.5 text-green-600" />
                          Valid: {parsedData.filter(s => s.isValid).length}
                        </Badge>
                        <Badge variant="outline" className="px-3 py-1">
                          <XCircle className="mr-1.5 h-3.5 w-3.5 text-red-600" />
                          Invalid: {parsedData.filter(s => !s.isValid).length}
                        </Badge>
                      </div>
                    </div>
                    {/* Show curriculum info */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground border-t pt-3">
                      <FileSpreadsheet className="h-4 w-4" />
                      <span>
                        Target curriculum: {getCurriculumDisplayName(curriculums.find(c => c.id === selectedCurriculumId) || {} as CurriculumData)}
                      </span>
                      <Separator orientation="vertical" className="h-4" />
                      <span>
                        Current subjects: {existingSubjects.length}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="all" className="w-full">
                    <TabsList className="w-full rounded-none border-b justify-start px-6 h-12 bg-muted/30">
                      <TabsTrigger value="all" className="data-[state=active]:bg-background">
                        All Subjects ({parsedData.length})
                      </TabsTrigger>
                      <TabsTrigger value="valid" className="data-[state=active]:bg-background">
                        <CheckCircle className="mr-1.5 h-3.5 w-3.5 text-green-600" />
                        Valid ({parsedData.filter(s => s.isValid).length})
                      </TabsTrigger>
                      <TabsTrigger value="invalid" className="data-[state=active]:bg-background">
                        <XCircle className="mr-1.5 h-3.5 w-3.5 text-red-600" />
                        Invalid ({parsedData.filter(s => !s.isValid).length})
                      </TabsTrigger>
                    </TabsList>

                    <div className="p-6">
                      <TabsContent value="all" className="mt-0">
                        <ReviewTable subjects={parsedData} />
                      </TabsContent>

                      <TabsContent value="valid" className="mt-0">
                        <ReviewTable subjects={parsedData.filter(s => s.isValid)} />
                      </TabsContent>

                      <TabsContent value="invalid" className="mt-0">
                        <ReviewTable subjects={parsedData.filter(s => !s.isValid)} showErrors />
                      </TabsContent>
                    </div>
                  </Tabs>
                </CardContent>
                <CardFooter className="bg-muted/30 flex justify-between">
                  <Button variant="outline" onClick={resetImport}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Start Over
                  </Button>
                  <Button
                    onClick={validateCodes}
                    disabled={!selectedCurriculumId || parsedData.length === 0 || isValidating}
                    className="min-w-[160px]"
                  >
                    {isValidating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Validating...
                      </>
                    ) : (
                      <>
                        Validate Data
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-6xl mx-auto space-y-6"
            >
              {/* Summary Cards */}
              <div className="grid gap-4 md:grid-cols-4">
                <Card className="border-green-200 bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-700 dark:text-green-400">Ready to Import</p>
                        <p className="text-3xl font-bold text-green-900 dark:text-green-300">{validSubjects.length}</p>
                      </div>
                      <div className="p-3 rounded-full bg-green-600/10">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-yellow-200 bg-gradient-to-br from-yellow-50 to-yellow-100/50 dark:from-yellow-950/20 dark:to-yellow-900/10">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Duplicates</p>
                        <p className="text-3xl font-bold text-yellow-900 dark:text-yellow-300">{duplicateSubjects.length}</p>
                      </div>
                      <div className="p-3 rounded-full bg-yellow-600/10">
                        <AlertTriangle className="h-6 w-6 text-yellow-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-red-200 bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-950/20 dark:to-red-900/10">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-red-700 dark:text-red-400">Invalid</p>
                        <p className="text-3xl font-bold text-red-900 dark:text-red-300">
                          {invalidSubjects.length - duplicateSubjects.length}
                        </p>
                      </div>
                      <div className="p-3 rounded-full bg-red-600/10">
                        <XCircle className="h-6 w-6 text-red-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-700 dark:text-blue-400">Total Parsed</p>
                        <p className="text-3xl font-bold text-blue-900 dark:text-blue-300">{parsedData.length}</p>
                      </div>
                      <div className="p-3 rounded-full bg-blue-600/10">
                        <FileSpreadsheet className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Validation Results */}
              <Card className="border-2">
                <CardHeader>
                  <div className="space-y-3">
                    <div>
                      <CardTitle>Validation Results</CardTitle>
                      <CardDescription>
                        Review the validation results before importing
                      </CardDescription>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <div className="flex items-center gap-2 text-sm">
                        <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                        <span className="text-blue-700 dark:text-blue-400 font-medium">
                          {getCurriculumDisplayName(curriculums.find(c => c.id === selectedCurriculumId) || {} as CurriculumData)}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <span className="font-medium">{existingSubjects.length}</span> existing +
                        <span className="font-medium text-green-600"> {validSubjects.length}</span> new =
                        <span className="font-medium"> {existingSubjects.length + validSubjects.length}</span> total
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Tabs defaultValue="valid" className="w-full">
                    <TabsList className="w-full rounded-none border-b justify-start px-6 h-12 bg-muted/30">
                      <TabsTrigger value="valid" className="data-[state=active]:bg-background">
                        <CheckCircle className="mr-1.5 h-3.5 w-3.5 text-green-600" />
                        Ready to Import ({validSubjects.length})
                      </TabsTrigger>
                      <TabsTrigger value="duplicates" className="data-[state=active]:bg-background">
                        <AlertTriangle className="mr-1.5 h-3.5 w-3.5 text-yellow-600" />
                        Duplicates ({duplicateSubjects.length})
                      </TabsTrigger>
                      <TabsTrigger value="invalid" className="data-[state=active]:bg-background">
                        <XCircle className="mr-1.5 h-3.5 w-3.5 text-red-600" />
                        Invalid ({invalidSubjects.length - duplicateSubjects.length})
                      </TabsTrigger>
                    </TabsList>

                    <div className="p-6">
                      <TabsContent value="valid" className="mt-0">
                        <ReviewTable subjects={validSubjects} />
                      </TabsContent>

                      <TabsContent value="duplicates" className="mt-0">
                        <ReviewTable subjects={duplicateSubjects} showErrors />
                      </TabsContent>

                      <TabsContent value="invalid" className="mt-0">
                        <ReviewTable
                          subjects={invalidSubjects.filter(s => !s.isDuplicate)}
                          showErrors
                        />
                      </TabsContent>
                    </div>
                  </Tabs>
                </CardContent>

                {validSubjects.length > 0 && (
                  <div className="px-6 pb-6">
                    <Alert className="border-green-200 bg-green-50 dark:bg-green-950/20">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertTitle>Ready to Import</AlertTitle>
                      <AlertDescription>
                        {validSubjects.length} subjects will be imported.
                        {invalidSubjects.length > 0 && ` ${invalidSubjects.length} subjects will be skipped due to errors.`}
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                <CardFooter className="bg-muted/30 flex justify-between">
                  <Button variant="outline" onClick={() => setCurrentStep(2)}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Review
                  </Button>
                  <Button
                    onClick={handleImport}
                    disabled={validSubjects.length === 0 || bulkImport.isPending}
                    className="min-w-[160px]"
                    size="lg"
                  >
                    {bulkImport.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Import {validSubjects.length} Subjects
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <Card className="border-2">
                <CardContent className="pt-12 pb-8">
                  <div className="text-center space-y-6">
                    {importProgress < 100 ? (
                      <>
                        <div className="inline-flex p-4 rounded-full bg-primary/10">
                          <Loader2 className="h-12 w-12 text-primary animate-spin" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-xl font-semibold">Importing Subjects</h3>
                          <p className="text-sm text-muted-foreground">
                            Please wait while we import your subjects...
                          </p>
                        </div>
                        <div className="space-y-2 max-w-sm mx-auto">
                          <Progress value={importProgress} className="h-2" />
                          <p className="text-xs text-muted-foreground">
                            {importProgress}% complete
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", duration: 0.5 }}
                          className="inline-flex p-4 rounded-full bg-green-100 dark:bg-green-900/20"
                        >
                          <CheckCircle className="h-12 w-12 text-green-600" />
                        </motion.div>
                        <div className="space-y-2">
                          <h3 className="text-xl font-semibold">Import Complete!</h3>
                          <p className="text-sm text-muted-foreground">
                            Successfully imported {importedCount} subjects
                          </p>
                        </div>
                        <Alert className="max-w-sm mx-auto border-green-200 bg-green-50 dark:bg-green-950/20">
                          <Sparkles className="h-4 w-4 text-green-600" />
                          <AlertDescription className="text-green-700 dark:text-green-400">
                            Redirecting to subjects page...
                          </AlertDescription>
                        </Alert>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Review Table Component
function ReviewTable({
  subjects,
  showErrors = false
}: {
  subjects: ParsedSubject[];
  showErrors?: boolean;
}) {
  if (subjects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <FileText className="h-12 w-12 mb-3 opacity-30" />
        <p className="text-sm">No subjects to display</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border overflow-hidden">
      <ScrollArea className="h-[400px]">
        <Table>
          <TableHeader className="sticky top-0 bg-muted/50 backdrop-blur">
            <TableRow>
              <TableHead className="w-12">Row</TableHead>
              <TableHead className="w-12">
                <div className="flex items-center justify-center">
                  <Info className="h-4 w-4" />
                </div>
              </TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Year</TableHead>
              <TableHead>Semester</TableHead>
              <TableHead className="text-center">Units</TableHead>
              <TableHead className="text-center">Lec</TableHead>
              <TableHead className="text-center">Lab</TableHead>
              <TableHead className="text-center">Prep</TableHead>
              {showErrors && <TableHead>Issues</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {subjects.map((subject, index) => (
              <TableRow
                key={`${subject.code}-${index}`}
                className={cn(
                  "hover:bg-muted/30 transition-colors",
                  !subject.isValid && "bg-red-50 dark:bg-red-950/10",
                  subject.isDuplicate && "bg-yellow-50 dark:bg-yellow-950/10"
                )}
              >
                <TableCell className="font-mono text-xs">{subject.row || index + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center">
                    {subject.isValid && !subject.isDuplicate ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : subject.isDuplicate ? (
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-mono font-medium">{subject.code}</TableCell>
                <TableCell className="max-w-[200px] truncate">{subject.name}</TableCell>
                <TableCell>
                  <Badge
                    variant={YEAR_LEVELS.includes(subject.yearLevel) ? "secondary" : "destructive"}
                    className="text-xs"
                  >
                    {subject.yearLevel.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={SEMESTERS.includes(subject.semester) ? "secondary" : "destructive"}
                    className="text-xs"
                  >
                    {subject.semester.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">{subject.units}</TableCell>
                <TableCell className="text-center">{subject.lec}</TableCell>
                <TableCell className="text-center">{subject.lab}</TableCell>
                <TableCell className="text-center">{subject.prep}</TableCell>
                {showErrors && (
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {subject.isDuplicate && (
                        <Badge variant="outline" className="text-xs border-yellow-600 text-yellow-700 dark:text-yellow-400">
                          Duplicate
                        </Badge>
                      )}
                      {subject.errors?.filter(e => e !== 'Subject code already exists').map((error, i) => (
                        <Badge key={i} variant="destructive" className="text-xs">
                          {error}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ScrollArea>
    </div>
  );
}