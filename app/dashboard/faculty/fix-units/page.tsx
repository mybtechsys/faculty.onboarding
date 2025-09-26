"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";

export default function FixFacultyUnitsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFixUnits = async () => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await api.post("/faculty/fix-max-units");
      setResult("Faculty max units have been fixed successfully!");
      toast.success("Faculty max units updated successfully");
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || "Failed to fix faculty max units";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Fix Faculty Max Units</h1>
        <p className="text-muted-foreground mt-1">
          This utility fixes the maximum regular units for all faculty members based on their type
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Faculty Max Units Fix</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            <p>This will update all faculty members to have the correct maximum regular units:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><strong>Part-time faculty:</strong> 12 units maximum</li>
              <li><strong>Full-time faculty:</strong> 24 units maximum</li>
              <li><strong>Other types:</strong> 24 units maximum (default)</li>
            </ul>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{result}</AlertDescription>
            </Alert>
          )}

          <Button 
            onClick={handleFixUnits} 
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fixing Faculty Max Units...
              </>
            ) : (
              "Fix Faculty Max Units"
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Click the "Fix Faculty Max Units" button above</li>
            <li>Wait for the operation to complete</li>
            <li>Go back to the Faculty page to see the updated load limits</li>
            <li>Part-time faculty should now show "X/12 units" instead of "X/24 units"</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}