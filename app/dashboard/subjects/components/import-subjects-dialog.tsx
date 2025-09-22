'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, XCircle, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useCurriculumList } from '@/app/dashboard/sections/hooks/use-curriculum-list';
import { useCheckSubjectCodes, useBulkImportSubjects } from '../hooks/use-subjects';
import { toast } from 'sonner';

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
}

interface ImportSubjectsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImportComplete?: () => void;
}

const YEAR_LEVELS = [
  'FIRST_YEAR',
  'SECOND_YEAR',
  'THIRD_YEAR',
  'FOURTH_YEAR',
  'FIFTH_YEAR',
];

const SEMESTERS = ['FIRST_SEMESTER', 'SECOND_SEMESTER', 'SUMMER'];

export function ImportSubjectsDialog({
  open,
  onOpenChange,
  onImportComplete,
}: ImportSubjectsDialogProps) {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedSubject[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [step, setStep] = useState<'select' | 'preview' | 'importing'>('select');

  const { data: curriculums = [], isLoading: isLoadingCurriculums } = useCurriculumList();
  const checkCodes = useCheckSubjectCodes();
  const bulkImport = useBulkImportSubjects();

  // Helper function to get curriculum display name
  const getCurriculumDisplayName = (curriculum: any) => {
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
  }, [curriculums, getCurriculumDisplayName]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      parseCSV(selectedFile);
    } else {
      toast.error('Please select a valid CSV file');
    }
  };

  const parseCSV = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());

      if (lines.length < 2) {
        toast.error('CSV file is empty or invalid');
        return;
      }

      const headers = lines[0].toLowerCase().replace(/\s+/g, ' ').split(',').map(h => h.trim());

      // Check for required columns
      const requiredColumns = ['code', 'name', 'year level', 'semester', 'no of units', 'lecture hours', 'laboratory hours', 'preparatory hours'];
      const missingHeaders = requiredColumns.filter(col => !headers.includes(col));

      if (missingHeaders.length > 0) {
        toast.error(`Missing required columns: ${missingHeaders.join(', ')}`);
        return;
      }

      const data: ParsedSubject[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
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
        };

        headers.forEach((header, index) => {
          const value = values[index] || '';
          const normalizedHeader = header.toLowerCase().trim();

          switch (normalizedHeader) {
            case 'code':
              subject.code = value.toUpperCase();
              break;
            case 'name':
              subject.name = value;
              break;
            case 'year level':
              subject.yearLevel = normalizeYearLevel(value);
              break;
            case 'semester':
              subject.semester = normalizeSemester(value);
              break;
            case 'description':
              subject.description = value;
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
              subject.prep = parseInt(value) || 0;
              break;
          }
        });

        // Validate the subject
        const errors: string[] = [];
        if (!subject.code) errors.push('Code is required');
        if (!subject.name) errors.push('Name is required');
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
        setStep('preview');
        validateCodes(data);
      }
    } catch (error) {
      toast.error('Error parsing CSV file');
      console.error(error);
    }
  };

  const normalizeYearLevel = (value: string): string => {
    const normalized = value.toUpperCase().replace(/[^A-Z0-9]/g, '_');

    if (normalized.includes('1') || normalized.includes('FIRST')) return 'FIRST_YEAR';
    if (normalized.includes('2') || normalized.includes('SECOND')) return 'SECOND_YEAR';
    if (normalized.includes('3') || normalized.includes('THIRD')) return 'THIRD_YEAR';
    if (normalized.includes('4') || normalized.includes('FOURTH')) return 'FOURTH_YEAR';
    if (normalized.includes('5') || normalized.includes('FIFTH')) return 'FIFTH_YEAR';

    return normalized;
  };

  const normalizeSemester = (value: string): string => {
    const normalized = value.toUpperCase().replace(/[^A-Z]/g, '');

    if (normalized.includes('FIRST') || normalized === '1ST') return 'FIRST_SEMESTER';
    if (normalized.includes('SECOND') || normalized === '2ND') return 'SECOND_SEMESTER';
    if (normalized.includes('SUMMER')) return 'SUMMER';

    return value.toUpperCase().replace(/\s+/g, '_');
  };

  const validateCodes = async (subjects: ParsedSubject[]) => {
    if (!selectedCurriculumId) return;

    setIsValidating(true);
    try {
      const codes = subjects.map(s => s.code);
      const duplicates = await checkCodes.mutateAsync({
        curriculumId: selectedCurriculumId,
        codes,
      });

      const updatedData = subjects.map(subject => ({
        ...subject,
        isDuplicate: duplicates.includes(subject.code),
        errors: duplicates.includes(subject.code)
          ? [...(subject.errors || []), 'Subject code already exists']
          : subject.errors,
        isValid: subject.isValid && !duplicates.includes(subject.code),
      }));

      setParsedData(updatedData);
    } catch (error) {
      console.error('Error validating codes:', error);
    } finally {
      setIsValidating(false);
    }
  };

  const validSubjects = useMemo(() =>
    parsedData.filter(s => s.isValid && !s.isDuplicate),
    [parsedData]
  );

  const invalidSubjects = useMemo(() =>
    parsedData.filter(s => !s.isValid || s.isDuplicate),
    [parsedData]
  );

  const handleImport = async () => {
    if (!selectedCurriculumId || validSubjects.length === 0) {
      toast.error('Please select a curriculum and ensure you have valid subjects to import');
      return;
    }

    setStep('importing');

    try {
      await bulkImport.mutateAsync({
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

      toast.success(`Successfully imported ${validSubjects.length} subjects`);
      onImportComplete?.();
      handleClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to import subjects');
      setStep('preview');
    }
  };

  const handleClose = () => {
    setSelectedCurriculumId('');
    setFile(null);
    setParsedData([]);
    setStep('select');
    onOpenChange(false);
  };

  const downloadTemplate = () => {
    const csvContent =
      'CODE,NAME,YEAR LEVEL,SEMESTER,DESCRIPTION,NO OF UNITS,STATUS,LECTURE HOURS,LABORATORY HOURS,PREPARATORY HOURS\n' +
      'CC101,Introduction to Computing,FIRST YEAR,FIRST SEMESTER,,3,ACTIVE,2,3,0\n' +
      'CC102,Computer Programming Fundamentals,FIRST YEAR,FIRST SEMESTER,Basic programming concepts,3,ACTIVE,2,3,0\n' +
      'MATH101,Mathematics in the Modern World,FIRST YEAR,FIRST SEMESTER,,3,ACTIVE,3,0,0\n' +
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

  useEffect(() => {
    if (selectedCurriculumId && parsedData.length > 0) {
      validateCodes(parsedData);
    }
  }, [selectedCurriculumId]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Import Subjects from CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file to bulk import subjects. Select a curriculum first, then upload your file.
          </DialogDescription>
        </DialogHeader>

        {step === 'select' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="curriculum">Select Curriculum</Label>
              <Combobox
                options={curriculumOptions}
                value={selectedCurriculumId}
                onValueChange={setSelectedCurriculumId}
                placeholder={isLoadingCurriculums ? "Loading curriculums..." : "Select a curriculum"}
                searchPlaceholder="Search curriculum..."
                emptyText="No curriculum found"
                disabled={isLoadingCurriculums}
                className="w-full"
              />
            </div>

            {selectedCurriculumId && (
              <div className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <div className="space-y-2">
                    <Label htmlFor="file-upload" className="cursor-pointer">
                      <span className="text-primary hover:underline">Click to upload</span>
                      {' '}or drag and drop
                    </Label>
                    <p className="text-sm text-muted-foreground">CSV files only</p>
                    <input
                      id="file-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                </div>

                <Alert>
                  <FileText className="h-4 w-4" />
                  <AlertDescription className="space-y-2">
                    <p>CSV file should contain the following columns (in order):</p>
                    <ul className="list-disc list-inside text-sm">
                      <li><strong>CODE</strong>: Subject code (e.g., CC101)</li>
                      <li><strong>NAME</strong>: Subject name</li>
                      <li><strong>YEAR LEVEL</strong>: FIRST YEAR, SECOND YEAR, etc.</li>
                      <li><strong>SEMESTER</strong>: FIRST SEMESTER, SECOND SEMESTER, or SUMMER</li>
                      <li><strong>DESCRIPTION</strong>: Optional description</li>
                      <li><strong>NO OF UNITS</strong>: Number of units</li>
                      <li><strong>STATUS</strong>: ACTIVE or INACTIVE (optional, defaults to ACTIVE)</li>
                      <li><strong>LECTURE HOURS</strong>: Lecture hours per week</li>
                      <li><strong>LABORATORY HOURS</strong>: Laboratory hours per week</li>
                      <li><strong>PREPARATORY HOURS</strong>: Preparation hours per week</li>
                    </ul>
                    <Button
                      variant="link"
                      size="sm"
                      className="p-0 h-auto"
                      onClick={downloadTemplate}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download CSV Template
                    </Button>
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </div>
        )}

        {step === 'preview' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Selected Curriculum</Label>
                <p className="text-sm text-muted-foreground">
                  {getCurriculumDisplayName(curriculums.find(c => c.id === selectedCurriculumId))}
                </p>
              </div>
              <div className="flex gap-4">
                <div className="text-sm">
                  <CheckCircle className="inline h-4 w-4 text-green-600 mr-1" />
                  Valid: {validSubjects.length}
                </div>
                <div className="text-sm">
                  <XCircle className="inline h-4 w-4 text-red-600 mr-1" />
                  Invalid: {invalidSubjects.length}
                </div>
              </div>
            </div>

            {isValidating && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Validating subject codes...
                </AlertDescription>
              </Alert>
            )}

            <ScrollArea className="h-[400px] border rounded">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Status</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Semester</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Lec</TableHead>
                    <TableHead>Lab</TableHead>
                    <TableHead>Prep</TableHead>
                    <TableHead>Issues</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.map((subject, index) => (
                    <TableRow key={index} className={cn(
                      !subject.isValid && "bg-red-50 dark:bg-red-950/20",
                      subject.isDuplicate && "bg-yellow-50 dark:bg-yellow-950/20"
                    )}>
                      <TableCell>
                        {subject.isValid && !subject.isDuplicate ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </TableCell>
                      <TableCell className="font-mono">{subject.code}</TableCell>
                      <TableCell>{subject.name}</TableCell>
                      <TableCell>
                        <Badge variant={YEAR_LEVELS.includes(subject.yearLevel) ? "default" : "destructive"}>
                          {subject.yearLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={SEMESTERS.includes(subject.semester) ? "default" : "destructive"}>
                          {subject.semester}
                        </Badge>
                      </TableCell>
                      <TableCell>{subject.units}</TableCell>
                      <TableCell>{subject.lec}</TableCell>
                      <TableCell>{subject.lab}</TableCell>
                      <TableCell>{subject.prep}</TableCell>
                      <TableCell>
                        {subject.isDuplicate && (
                          <Badge variant="warning" className="mr-1">Duplicate</Badge>
                        )}
                        {subject.errors?.map((error, i) => (
                          <Badge key={i} variant="destructive" className="mr-1 mb-1">
                            {error}
                          </Badge>
                        ))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            {invalidSubjects.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {invalidSubjects.length} subject(s) have validation errors or duplicate codes.
                  Only valid subjects will be imported.
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <DialogFooter>
          {step === 'select' && (
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          )}

          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={() => setStep('select')}>
                Back
              </Button>
              <Button
                onClick={handleImport}
                disabled={validSubjects.length === 0 || isValidating || bulkImport.isPending}
              >
                {bulkImport.isPending ? 'Importing...' : `Import ${validSubjects.length} Subject(s)`}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}