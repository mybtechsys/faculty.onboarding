"use client";

import { useState, useCallback, useRef } from "react";
import { Upload, FileText, AlertCircle, CheckCircle, X, Download, Loader2, Info, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "sonner";
import api from "@/lib/api";
import Papa from "papaparse";

interface FacultyRecord {
  employeeNumber: string;
  name: string;
  email: string;
  institute: string;
  type: string;
  designation: string;
  degreeLevel: string;
  status: string;
  username?: string;
  password?: string;
}

interface UploadResult {
  success: boolean;
  email: string;
  name: string;
  message?: string;
  error?: string;
}

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

const BATCH_SIZE = 25; // Process 25 records at a time to prevent API timeouts
const BATCH_DELAY = 500; // 500ms delay between batches to prevent overload
const REQUIRED_COLUMNS = ["EMPLOYEE NUMBER", "NAME", "EMAIL", "INSTITUTE", "TYPE", "DESIGNATION", "DEGREE LEVEL", "STATUS"];

export default function FacultyUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [parsedData, setParsedData] = useState<FacultyRecord[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  const [currentBatch, setCurrentBatch] = useState(0);
  const [totalBatches, setTotalBatches] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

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

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateRecord = (record: any, rowIndex: number): ValidationError[] => {
    const errors: ValidationError[] = [];
    console.log(`🔍 Validating row ${rowIndex}:`, record);

    if (!record.employeeNumber || record.employeeNumber.trim() === "") {
      console.log(`  ❌ Row ${rowIndex}: Missing employee number`);
      errors.push({ row: rowIndex, field: "EMPLOYEE NUMBER", message: "Employee number is required" });
    }

    if (!record.name || record.name.trim() === "") {
      errors.push({ row: rowIndex, field: "NAME", message: "Name is required" });
    }

    if (!record.email || record.email.trim() === "") {
      errors.push({ row: rowIndex, field: "EMAIL", message: "Email is required" });
    } else if (!validateEmail(record.email)) {
      errors.push({ row: rowIndex, field: "EMAIL", message: "Invalid email format" });
    }

    if (!record.institute || record.institute.trim() === "") {
      errors.push({ row: rowIndex, field: "INSTITUTE", message: "Institute is required" });
    }

    if (!record.type || record.type.trim() === "") {
      errors.push({ row: rowIndex, field: "TYPE", message: "Type is required" });
    }

    // Validate faculty type
    const validTypes = ["FULL_TIME", "PART_TIME", "GUEST_LECTURER", "PERMANENT", "CASUAL"];
    if (record.type && !validTypes.includes(record.type)) {
      errors.push({ 
        row: rowIndex, 
        field: "TYPE", 
        message: `Type must be one of: ${validTypes.join(", ")}` 
      });
    }

    // Validate designation if provided
    const validDesignations = ["FACULTY", "STAFF", "DEAN", "PROGRAM_ADMINISTRATOR", "HEAD", "PRESIDENT", 
                              "VICE_PRESIDENT", "EXECUTIVE_ASSISTANT", "ADMINISTRATIVE_ASSISTANT", 
                              "SUBJECT_COORDINATOR", "PRINCIPAL", "ASSISTANT_PRINCIPAL", 
                              "PROFESSOR", "ASSOCIATE_PROFESSOR", "ASSISTANT_PROFESSOR", "INSTRUCTOR",
                              "DEPARTMENT_CHAIR", "ACADEMIC_DIRECTOR", "RESEARCH_DIRECTOR", "LAB_COORDINATOR",
                              "LIBRARIAN", "COUNSELOR", "ACCOUNTANT", "CASHIER", "REGISTRAR", 
                              "SYSTEM_ADMINISTRATOR", "SYSTEM_ENCODER", "CUSTOM"];
    if (record.designation && record.designation.trim() !== "" && !validDesignations.includes(record.designation)) {
      errors.push({ 
        row: rowIndex, 
        field: "DESIGNATION", 
        message: `Invalid designation. Must be exactly one of: ${validDesignations.join(", ")}` 
      });
    }

    // Validate degree level if provided
    const validDegreeLevels = ["DOCTORATE_DEGREE", "MASTERS_DEGREE", "BACHELORS_DEGREE", "UNDERGRADUATE_DIPLOMA", "JURIS_DOCTOR"];
    if (record.degreeLevel && record.degreeLevel.trim() !== "" && !validDegreeLevels.includes(record.degreeLevel)) {
      errors.push({
        row: rowIndex,
        field: "DEGREE LEVEL",
        message: `Degree Level must be one of: ${validDegreeLevels.join(", ")}`
      });
    }

    // Validate status if provided
    const validStatuses = ["ACTIVE", "INACTIVE"];
    if (record.status && record.status.trim() !== "" && !validStatuses.includes(record.status)) {
      errors.push({ 
        row: rowIndex, 
        field: "STATUS", 
        message: `Status must be one of: ${validStatuses.join(", ")}` 
      });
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
        const transformedData: FacultyRecord[] = [];
        const allErrors: ValidationError[] = [];

        data.forEach((row, index) => {
          console.log(`📋 Processing row ${index + 2}:`, row);

          const record: FacultyRecord = {
            employeeNumber: row["EMPLOYEE NUMBER"]?.trim() || "",
            name: row["NAME"]?.trim() || "",
            email: row["EMAIL"]?.trim().toLowerCase() || "",
            institute: row["INSTITUTE"]?.trim() || "",
            type: row["TYPE"]?.trim() || "FULL_TIME", // Default to FULL_TIME
            designation: row["DESIGNATION"]?.trim() || "FACULTY", // Default to FACULTY
            degreeLevel: row["DEGREE LEVEL"]?.trim() || "",
            status: row["STATUS"]?.trim() || "ACTIVE", // Default to ACTIVE
            username: row["USERNAME"]?.trim() || undefined,
            password: row["PASSWORD"]?.trim() || undefined,
          };

          console.log(`✏️ Parsed record:`, record);

          const errors = validateRecord(record, index + 2); // +2 for 1-based index + header row
          if (errors.length > 0) {
            console.log(`❌ Validation errors for row ${index + 2}:`, errors);
          } else {
            console.log(`✅ Row ${index + 2} passed validation`);
          }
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

  const uploadBatch = async (batch: FacultyRecord[], batchNumber: number): Promise<UploadResult[]> => {
    console.log(`📤 Uploading batch ${batchNumber} with ${batch.length} records`);
    console.log(`📝 Batch data:`, batch);

    try {
      const response = await api.post("/faculty/bulk", {
        faculties: batch
      });

      console.log(`✅ Batch ${batchNumber} response:`, response);
      console.log(`📊 Response data:`, response.data);

      const results = response.data?.data || [];
      const processedResults = results.map((result: any) => ({
        success: result.success !== false,
        email: result.email,
        name: result.name,
        message: result.message,
        error: result.error
      }));

      console.log(`📦 Processed results for batch ${batchNumber}:`, processedResults);
      return processedResults;
    } catch (error: any) {
      console.error(`❌ Batch ${batchNumber} failed:`, error);
      console.error(`🔍 Error details:`, {
        message: error.message,
        response: error.response,
        data: error.response?.data,
        status: error.response?.status
      });

      // Check if it's a validation error from backend
      if (error.response?.data?.message) {
        console.log(`⚠️ Backend validation error: ${error.response.data.message}`);
      }

      return batch.map(record => ({
        success: false,
        email: record.email,
        name: record.name,
        error: error.response?.data?.message || error.message || "Upload failed"
      }));
    }
  };

  const handleUpload = async () => {
    console.log("🚀 Starting upload process...");
    console.log(`📊 Parsed data count: ${parsedData.length}`);
    console.log(`⚠️ Validation errors count: ${validationErrors.length}`);
    console.log("📦 Parsed data:", parsedData);

    if (parsedData.length === 0) {
      console.log("❌ No valid data to upload");
      toast.error("No valid data to upload");
      return;
    }

    if (validationErrors.length > 0) {
      console.log("❌ Validation errors found:", validationErrors);
      toast.error("Please fix validation errors before uploading");
      return;
    }

    console.log("✅ Validation passed, starting upload...");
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
        console.log(`📤 Processing batch ${i + 1}/${totalBatches} (records ${start + 1}-${end})`);
        const batchResults = await uploadBatch(batch, i + 1);
        allResults.push(...batchResults);
        setUploadResults([...allResults]);

        const progressPercentage = Math.round(((i + 1) / totalBatches) * 100);
        setProgress(progressPercentage);

        // Add a small delay between batches to avoid overwhelming the server
        if (i < totalBatches - 1) {
          console.log(`⏱️ Waiting ${BATCH_DELAY}ms before next batch...`);
          await new Promise(resolve => setTimeout(resolve, BATCH_DELAY));
        }
      } catch (error) {
        console.error(`❌ Error uploading batch ${i + 1}:`, error);
        // Add failed results for this batch
        const failedBatch = batch.map(record => ({
          success: false,
          email: record.email,
          name: record.name,
          error: `Batch ${i + 1} failed: ${error instanceof Error ? error.message : 'Unknown error'}`
        }));
        allResults.push(...failedBatch);
        setUploadResults([...allResults]);
        // Continue processing remaining batches
      }
    }

    const successCount = allResults.filter(r => r.success).length;
    const failCount = allResults.filter(r => !r.success).length;

    if (successCount > 0 && failCount === 0) {
      toast.success(`Successfully uploaded all ${successCount} faculty members`);
    } else if (successCount > 0 && failCount > 0) {
      toast.warning(`Uploaded ${successCount} faculty members, ${failCount} failed`);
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
    const template = "EMPLOYEE NUMBER,NAME,EMAIL,INSTITUTE,TYPE,DESIGNATION,DEGREE LEVEL,STATUS,USERNAME,PASSWORD\n" +
      "24-20001,John Doe,john.doe@university.edu,Computer Science,FULL_TIME,FACULTY,MASTERS_DEGREE,ACTIVE,jdoe,Pass123!\n" +
      "24-20002,Jane Smith,jane.smith@university.edu,Engineering,PART_TIME,DEAN,DOCTORATE_DEGREE,ACTIVE,jsmith,Pass456!\n" +
      "24-20003,Bob Johnson,bob.johnson@university.edu,Mathematics,GUEST_LECTURER,FACULTY,UNDERGRADUATE_DIPLOMA,INACTIVE,bjohnson,Pass789!\n" +
      "24-20004,Alice Brown,alice.brown@university.edu,Physics,PERMANENT,PROGRAM_ADMINISTRATOR,JURIS_DOCTOR,ACTIVE,abrown,Pass321!";
    
    const blob = new Blob([template], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "faculty_upload_template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadResults = () => {
    if (uploadResults.length === 0) return;

    const csv = Papa.unparse(uploadResults.map(r => ({
      Name: r.name,
      Email: r.email,
      Status: r.success ? "Success" : "Failed",
      Message: r.message || r.error || ""
    })));

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `faculty_upload_results_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Bulk Faculty Upload</h1>
          <p className="text-muted-foreground mt-1">
            Upload multiple faculty members using a CSV file
          </p>
        </div>
        <Button onClick={downloadTemplate} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Download Template
        </Button>
      </div>

      {/* File Upload Card - Moved to top */}
      <Card>
        <CardHeader>
          <CardTitle>Upload CSV File</CardTitle>
          <CardDescription>
            Select a CSV file with faculty information. Use the guidelines table below to ensure correct formatting. Maximum 100 records will be processed in batches of 25.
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

            {/* Validation Errors */}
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

            {/* Parsed Data Summary */}
            {parsedData.length > 0 && validationErrors.length === 0 && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    <p>Ready to upload {parsedData.length} faculty members in {totalBatches} batch{totalBatches > 1 ? "es" : ""}</p>
                    <p className="text-xs text-muted-foreground">
                      All field values have been validated and mapped to system requirements
                    </p>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {/* Upload Button */}
            {parsedData.length > 0 && validationErrors.length === 0 && !uploading && uploadResults.length === 0 && (
              <Button onClick={handleUpload} className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Start Upload
              </Button>
            )}

            {/* Upload Progress */}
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
                <p className="text-xs text-muted-foreground text-center">
                  {Math.round((currentBatch - 1) * BATCH_SIZE + (progress / 100 * BATCH_SIZE))} of {parsedData.length} records processed
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* CSV Format Guidelines - Always visible */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-blue-600" />
            <CardTitle>CSV Format Guidelines</CardTitle>
          </div>
          <CardDescription>
            Required fields and accepted values for successful upload
          </CardDescription>
        </CardHeader>
        <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-28">Field</TableHead>
                    <TableHead className="w-20">Required</TableHead>
                    <TableHead>Accepted Values</TableHead>
                    <TableHead className="w-40">Example</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">EMPLOYEE NUMBER</TableCell>
                    <TableCell>
                      <Badge variant="destructive" className="text-xs">Required</Badge>
                    </TableCell>
                    <TableCell>Employee ID format</TableCell>
                    <TableCell className="font-mono text-sm">24-20001</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Unique employee identifier</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">NAME</TableCell>
                    <TableCell>
                      <Badge variant="destructive" className="text-xs">Required</Badge>
                    </TableCell>
                    <TableCell>Full name</TableCell>
                    <TableCell className="font-mono text-sm">John Doe</TableCell>
                    <TableCell className="text-sm text-muted-foreground">First and last name</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">EMAIL</TableCell>
                    <TableCell>
                      <Badge variant="destructive" className="text-xs">Required</Badge>
                    </TableCell>
                    <TableCell>Valid email format</TableCell>
                    <TableCell className="font-mono text-sm">john.doe@university.edu</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Must be unique in system</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">INSTITUTE</TableCell>
                    <TableCell>
                      <Badge variant="destructive" className="text-xs">Required</Badge>
                    </TableCell>
                    <TableCell>Institute name</TableCell>
                    <TableCell className="font-mono text-sm">Computer Science</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Must match existing institute</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">TYPE</TableCell>
                    <TableCell>
                      <Badge variant="destructive" className="text-xs">Required</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="outline" className="text-xs">FULL_TIME</Badge>
                        <Badge variant="outline" className="text-xs">PART_TIME</Badge>
                        <Badge variant="outline" className="text-xs">GUEST_LECTURER</Badge>
                        <Badge variant="outline" className="text-xs">PERMANENT</Badge>
                        <Badge variant="outline" className="text-xs">CASUAL</Badge>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">FULL_TIME</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Employment type</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">DESIGNATION</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-muted-foreground mb-1">All accepted values:</div>
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-xs">FACULTY</Badge>
                          <Badge variant="outline" className="text-xs">STAFF</Badge>
                          <Badge variant="outline" className="text-xs">DEAN</Badge>
                          <Badge variant="outline" className="text-xs">PROGRAM_ADMINISTRATOR</Badge>
                          <Badge variant="outline" className="text-xs">HEAD</Badge>
                          <Badge variant="outline" className="text-xs">PRESIDENT</Badge>
                          <Badge variant="outline" className="text-xs">VICE_PRESIDENT</Badge>
                          <Badge variant="outline" className="text-xs">EXECUTIVE_ASSISTANT</Badge>
                          <Badge variant="outline" className="text-xs">ADMINISTRATIVE_ASSISTANT</Badge>
                          <Badge variant="outline" className="text-xs">SUBJECT_COORDINATOR</Badge>
                          <Badge variant="outline" className="text-xs">PRINCIPAL</Badge>
                          <Badge variant="outline" className="text-xs">ASSISTANT_PRINCIPAL</Badge>
                          <Badge variant="outline" className="text-xs">ACCOUNTANT</Badge>
                          <Badge variant="outline" className="text-xs">CASHIER</Badge>
                          <Badge variant="outline" className="text-xs">REGISTRAR</Badge>
                          <Badge variant="outline" className="text-xs">SYSTEM_ADMINISTRATOR</Badge>
                          <Badge variant="outline" className="text-xs">SYSTEM_ENCODER</Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">FACULTY</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Defaults to "FACULTY" if empty</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">DEGREE LEVEL</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="outline" className="text-xs">DOCTORATE_DEGREE</Badge>
                        <Badge variant="outline" className="text-xs">MASTERS_DEGREE</Badge>
                        <Badge variant="outline" className="text-xs">BACHELORS_DEGREE</Badge>
                        <Badge variant="outline" className="text-xs">UNDERGRADUATE_DIPLOMA</Badge>
                        <Badge variant="outline" className="text-xs">JURIS_DOCTOR</Badge>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">MASTERS_DEGREE</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Highest education level</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">STATUS</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Badge variant="outline" className="text-xs">ACTIVE</Badge>
                        <Badge variant="outline" className="text-xs">INACTIVE</Badge>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">ACTIVE</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Defaults to "ACTIVE" if empty</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">USERNAME</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    </TableCell>
                    <TableCell>Login username</TableCell>
                    <TableCell className="font-mono text-sm">rmcalimlim</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Creates user account if provided with password</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">PASSWORD</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">Optional</Badge>
                    </TableCell>
                    <TableCell>Account password</TableCell>
                    <TableCell className="font-mono text-sm">2410121</TableCell>
                    <TableCell className="text-sm text-muted-foreground">Required if username is provided</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                  <Info className="h-4 w-4 text-blue-600" />
                  Important Notes
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>File limit:</strong> Maximum 100 records per upload</li>
                  <li>• <strong>Processing:</strong> Records are processed in batches of 25 to prevent errors</li>
                  <li>• <strong>Institute matching:</strong> Institute names must exactly match existing institutes in the system</li>
                  <li>• <strong>Email uniqueness:</strong> Each email address must be unique across the system</li>
                  <li>• <strong>Case sensitivity:</strong> Field values are case-insensitive (e.g., "full-time" = "Full-time")</li>
                </ul>
              </div>
          </CardContent>
        )}
      </Card>

      {/* Upload Results */}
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
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      result.success 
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
                        <p className="font-medium text-sm">{result.name}</p>
                        <p className="text-xs text-muted-foreground">{result.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={result.success ? "success" : "destructive"}>
                        {result.success ? "Success" : "Failed"}
                      </Badge>
                      {result.error && (
                        <p className="text-xs text-red-600 mt-1">{result.error}</p>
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