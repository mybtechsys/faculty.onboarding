"use client";

import { useState, useCallback, useRef } from "react";
import { Upload, FileText, AlertCircle, CheckCircle, X, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { useBulkImportSections } from "../hooks/use-sections";
import Papa from "papaparse";

interface SectionRecord {
  curriculum: string;
  sectionName: string;
  academicYear: string;
  semester: string;
  yearLevel: string;
  programAdmin: string;
  status: string;
}

interface UploadResult {
  success: boolean;
  sectionName: string;
  curriculum: string;
  message?: string;
  error?: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

const BATCH_SIZE = 25;
const BATCH_DELAY = 500;
const REQUIRED_COLUMNS = ["CURRICULUM", "SECTION NAME", "ACADEMIC YEAR", "SEMESTER", "YEAR LEVEL", "PROGRAM ADMIN", "STATUS"];

const VALID_SEMESTERS = ["FIRST_SEMESTER", "SECOND_SEMESTER", "SUMMER"];
const VALID_YEAR_LEVELS = ["FIRST_YEAR", "SECOND_YEAR", "THIRD_YEAR", "FOURTH_YEAR", "FIFTH_YEAR", "GRADE_11", "GRADE_12"];

export default function SectionImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [parsedData, setParsedData] = useState<SectionRecord[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const bulkImport = useBulkImportSections();

  const resetState = () => {
    setFile(null);
    setParsedData([]);
    setValidationErrors([]);
    setUploadResults([]);
    setProgress(0);
    setCurrentBatch(0);
    setTotalBatches(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const validateRecord = (record: any, rowIndex: number): ValidationError[] => {
    const errors: ValidationError[] = [];

    // Validate curriculum format "Program Name (YYYY-YYYY)"
    if (!record.curriculum || record.curriculum.trim() === "") {
      errors.push({ row: rowIndex, field: "CURRICULUM", message: "Curriculum is required" });
    } else {
      const curriculumPattern = /^(.+)\s*\((\d{4}-\d{4})\)$/;
      if (!curriculumPattern.test(record.curriculum.trim())) {
        errors.push({ row: rowIndex, field: "CURRICULUM", message: "Invalid format. Expected: 'Program Name (YYYY-YYYY)'" });
      }
    }

    if (!record.sectionName || record.sectionName.trim() === "") {
      errors.push({ row: rowIndex, field: "SECTION NAME", message: "Section name is required" });
    }

    if (!record.academicYear || record.academicYear.trim() === "") {
      errors.push({ row: rowIndex, field: "ACADEMIC YEAR", message: "Academic year is required" });
    } else if (!/^\d{4}-\d{4}$/.test(record.academicYear.trim())) {
      errors.push({ row: rowIndex, field: "ACADEMIC YEAR", message: "Format must be YYYY-YYYY" });
    }

    if (!record.semester || record.semester.trim() === "") {
      errors.push({ row: rowIndex, field: "SEMESTER", message: "Semester is required" });
    } else if (!VALID_SEMESTERS.includes(record.semester.trim().toUpperCase())) {
      errors.push({ row: rowIndex, field: "SEMESTER", message: `Must be one of: ${VALID_SEMESTERS.join(", ")}` });
    }

    if (!record.yearLevel || record.yearLevel.trim() === "") {
      errors.push({ row: rowIndex, field: "YEAR LEVEL", message: "Year level is required" });
    } else if (!VALID_YEAR_LEVELS.includes(record.yearLevel.trim().toUpperCase())) {
      errors.push({ row: rowIndex, field: "YEAR LEVEL", message: `Must be one of: ${VALID_YEAR_LEVELS.join(", ")}` });
    }

    if (!record.programAdmin || record.programAdmin.trim() === "") {
      errors.push({ row: rowIndex, field: "PROGRAM ADMIN", message: "Program admin full name is required" });
    }

    const validStatuses = ["ACTIVE", "INACTIVE"];
    if (record.status && record.status.trim() !== "" && !validStatuses.includes(record.status.toUpperCase())) {
      errors.push({ row: rowIndex, field: "STATUS", message: "Status must be ACTIVE or INACTIVE" });
    }

    return errors;
  };

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith(".csv")) {
        toast.error("Please select a CSV file");
        return;
      }
      setFile(selectedFile);
      setUploadResults([]);
      setValidationErrors([]);
    }
  }, []);

  const parseCSV = useCallback(() => {
    if (!file) return;

    setParsing(true);
    setValidationErrors([]);
    setParsedData([]);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toUpperCase(),
      complete: (results) => {
        const data = results.data as any[];

        // Validate column headers
        const headers = Object.keys(data[0] || {});
        const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));

        if (missingColumns.length > 0) {
          toast.error(`Missing required columns: ${missingColumns.join(", ")}`);
          setParsing(false);
          return;
        }

        // Transform and validate data
        const transformedData: SectionRecord[] = [];
        const allErrors: ValidationError[] = [];

        data.forEach((row, index) => {
          const record: SectionRecord = {
            curriculum: row["CURRICULUM"]?.trim() || "",
            sectionName: row["SECTION NAME"]?.trim() || "",
            academicYear: row["ACADEMIC YEAR"]?.trim() || "",
            semester: row["SEMESTER"]?.trim() || "",
            yearLevel: row["YEAR LEVEL"]?.trim() || "",
            programAdmin: row["PROGRAM ADMIN"]?.trim() || "",
            status: row["STATUS"]?.trim() || "ACTIVE",
          };

          const errors = validateRecord(record, index + 2);
          allErrors.push(...errors);

          if (errors.length === 0) {
            transformedData.push(record);
          }
        });

        setValidationErrors(allErrors);
        setParsedData(transformedData);

        const batches = Math.ceil(transformedData.length / BATCH_SIZE);
        setTotalBatches(batches);

        if (allErrors.length > 0) {
          toast.warning(`Found ${allErrors.length} validation errors. Fix them before uploading.`);
        } else if (transformedData.length === 0) {
          toast.error("No valid records found in the CSV file");
        } else {
          toast.success(`Successfully parsed ${transformedData.length} valid records`);
        }

        setParsing(false);
      },
      error: (error) => {
        toast.error(`Error parsing CSV: ${error.message}`);
        setParsing(false);
      },
    });
  }, [file]);

  const uploadBatch = async (batch: SectionRecord[], batchNumber: number): Promise<UploadResult[]> => {
    try {
      const results = await bulkImport.mutateAsync({ sections: batch });
      return results;
    } catch (error: any) {
      return batch.map(record => ({
        success: false,
        sectionName: record.sectionName,
        curriculum: record.curriculum,
        error: error.message || "Upload failed"
      }));
    }
  };

  const handleUpload = async () => {
    if (parsedData.length === 0) {
      toast.error("No valid data to upload");
      return;
    }

    if (validationErrors.length > 0) {
      toast.error("Please fix validation errors before uploading");
      return;
    }

    setUploading(true);
    setUploadResults([]);
    setProgress(0);
    abortControllerRef.current = new AbortController();

    const allResults: UploadResult[] = [];
    const totalRecords = parsedData.length;

    for (let i = 0; i < totalBatches; i++) {
      if (abortControllerRef.current?.signal.aborted) {
        break;
      }

      const start = i * BATCH_SIZE;
      const end = Math.min(start + BATCH_SIZE, totalRecords);
      const batch = parsedData.slice(start, end);

      setCurrentBatch(i + 1);

      try {
        const batchResults = await uploadBatch(batch, i + 1);
        allResults.push(...batchResults);
        setUploadResults([...allResults]);

        const progressPercentage = Math.round(((i + 1) / totalBatches) * 100);
        setProgress(progressPercentage);

        if (i < totalBatches - 1) {
          await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
        }
      } catch (error) {
        const failedBatch = batch.map(record => ({
          success: false,
          sectionName: record.sectionName,
          curriculum: record.curriculum,
          error: `Batch ${i + 1} failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        }));
        allResults.push(...failedBatch);
        setUploadResults([...allResults]);
      }
    }

    const successCount = allResults.filter(r => r.success).length;
    const failCount = allResults.filter(r => !r.success).length;

    if (successCount > 0 && failCount === 0) {
      toast.success(`Successfully uploaded all ${successCount} sections`);
    } else if (successCount > 0 && failCount > 0) {
      toast.warning(`Uploaded ${successCount} sections, ${failCount} failed`);
    } else {
      toast.error("Upload failed for all records");
    }

    setUploading(false);
  };

  const cancelUpload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      toast.info("Upload cancelled");
    }
    setUploading(false);
  };

  const downloadTemplate = () => {
    const template = "CURRICULUM,SECTION NAME,ACADEMIC YEAR,SEMESTER,YEAR LEVEL,PROGRAM ADMIN,STATUS\n" +
      "Bachelor of Arts in History (2022-2023),BAH 4A,2025-2026,SECOND_SEMESTER,FOURTH_YEAR,ROBERT JOHN I. DONESA,ACTIVE\n" +
      "Bachelor of Elementary Education (2024-2025),BEED 2B,2025-2026,FIRST_SEMESTER,SECOND_YEAR,ANALIZA VERDILLO,ACTIVE\n" +
      "Bachelor of Science in Hospitality Management (2024-2025),BSHM 1A,2025-2026,FIRST_SEMESTER,FIRST_YEAR,JOHN ERWIN SJ. CANO,ACTIVE\n" +
      "Bachelor of Science in Information Technology (2024-2025),BSIT 3C,2025-2026,SECOND_SEMESTER,THIRD_YEAR,GINO C. ESPIÑOSA,ACTIVE";

    const blob = new Blob([template], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "section_upload_template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadResults = () => {
    if (uploadResults.length === 0) return;

    const csv = Papa.unparse(uploadResults.map(r => ({
      SectionName: r.sectionName,
      Curriculum: r.curriculum,
      Status: r.success ? "Success" : "Failed",
      Message: r.message || r.error || ""
    })));

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `section_upload_results_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Bulk Section Import</h1>
          <p className="text-muted-foreground mt-1">
            Upload multiple sections using a CSV file
          </p>
        </div>
        <Button onClick={downloadTemplate} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download Template
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload CSV File</CardTitle>
          <CardDescription>
            Select a CSV file with section information. Records are processed in batches of 25.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploading}
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                variant="outline"
              >
                <Upload className="mr-2 h-4 w-4" />
                Select CSV File
              </Button>

              {file && (
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{file.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={resetState}
                    disabled={uploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {file && !parsedData.length && (
              <Button
                onClick={parseCSV}
                disabled={parsing || uploading}
              >
                {parsing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Parsing CSV...
                  </>
                ) : (
                  "Parse CSV"
                )}
              </Button>
            )}

            {validationErrors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    <p className="font-semibold">Validation Errors:</p>
                    <ScrollArea className="h-32">
                      {validationErrors.slice(0, 10).map((error, index) => (
                        <div key={index} className="text-xs">
                          Row {error.row}: {error.field} - {error.message}
                        </div>
                      ))}
                      {validationErrors.length > 10 && (
                        <div className="text-xs font-semibold mt-2">
                          ...and {validationErrors.length - 10} more errors
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {parsedData.length > 0 && validationErrors.length === 0 && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  Ready to upload {parsedData.length} sections in {totalBatches} batch{totalBatches > 1 ? "es" : ""}
                </AlertDescription>
              </Alert>
            )}

            {parsedData.length > 0 && validationErrors.length === 0 && !uploading && uploadResults.length === 0 && (
              <Button onClick={handleUpload} className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Start Upload
              </Button>
            )}

            {uploading && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Uploading batch {currentBatch} of {totalBatches}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={cancelUpload}
                  >
                    Cancel
                  </Button>
                </div>
                <Progress value={progress} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CSV Format Guidelines</CardTitle>
          <CardDescription>
            Required fields and accepted values
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Field</TableHead>
                <TableHead>Required</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Example</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">CURRICULUM</TableCell>
                <TableCell><Badge variant="destructive">Required</Badge></TableCell>
                <TableCell>Format: "Program Name (YYYY-YYYY)"</TableCell>
                <TableCell className="font-mono text-xs">Bachelor of Arts in History (2022-2023)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">SECTION NAME</TableCell>
                <TableCell><Badge variant="destructive">Required</Badge></TableCell>
                <TableCell>Section identifier</TableCell>
                <TableCell className="font-mono">BAH 4A</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">ACADEMIC YEAR</TableCell>
                <TableCell><Badge variant="destructive">Required</Badge></TableCell>
                <TableCell>Format: YYYY-YYYY</TableCell>
                <TableCell className="font-mono">2025-2026</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">SEMESTER</TableCell>
                <TableCell><Badge variant="destructive">Required</Badge></TableCell>
                <TableCell>FIRST_SEMESTER, SECOND_SEMESTER, SUMMER</TableCell>
                <TableCell className="font-mono">SECOND_SEMESTER</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">YEAR LEVEL</TableCell>
                <TableCell><Badge variant="destructive">Required</Badge></TableCell>
                <TableCell>FIRST_YEAR, SECOND_YEAR, etc., GRADE_11, GRADE_12</TableCell>
                <TableCell className="font-mono">FOURTH_YEAR</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">PROGRAM ADMIN</TableCell>
                <TableCell><Badge variant="destructive">Required</Badge></TableCell>
                <TableCell>Program admin full name (must have PROGRAM_ADMINISTRATOR designation)</TableCell>
                <TableCell className="font-mono">ROBERT JOHN I. DONESA</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">STATUS</TableCell>
                <TableCell><Badge variant="secondary">Optional</Badge></TableCell>
                <TableCell>ACTIVE or INACTIVE (defaults to ACTIVE)</TableCell>
                <TableCell className="font-mono">ACTIVE</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {uploadResults.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Upload Results</CardTitle>
                <CardDescription>
                  {uploadResults.filter(r => r.success).length} successful, {uploadResults.filter(r => !r.success).length} failed
                </CardDescription>
              </div>
              <Button onClick={downloadResults} variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export Results
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-2">
                {uploadResults.map((result, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 rounded-lg border ${result.success
                      ? "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800"
                      : "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      {result.success ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-red-600" />
                      )}
                      <div>
                        <p className="font-medium text-sm">{result.sectionName}</p>
                        <p className="text-xs text-muted-foreground">{result.curriculum}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={result.success ? "success" : "destructive"}>
                        {result.success ? "Success" : "Failed"}
                      </Badge>
                      {result.error && (
                        <p className="text-xs text-red-600 mt-1 max-w-md">{result.error}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
