import Link from "next/link";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex flex-col items-center space-y-6 text-center">
        <div className="relative">
          <FileQuestion className="h-24 w-24 text-muted-foreground/50" />
          <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
            <span className="text-xl font-bold text-destructive">!</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tighter">404 - Page Not Found</h1>
          <p className="text-muted-foreground max-w-[500px] mx-auto">
            The page you're looking for doesn't exist or has been moved. 
            Please check the URL or navigate back to a valid page.
          </p>
        </div>

        <div className="flex gap-4">
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Link>
          </Button>
          
          <Button asChild>
            <Link href="/dashboard">
              <Home className="mr-2 h-4 w-4" />
              Dashboard
            </Link>
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">
          Error Code: 404 | Resource Not Found
        </div>
      </div>
    </div>
  );
}