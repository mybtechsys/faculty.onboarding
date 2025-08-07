"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileQuestion, Home, ArrowLeft, Users, Calendar, BookOpen, Building, Grid3x3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function DashboardNotFound() {
  const router = useRouter();

  const dashboardPages = [
    { title: "Overview", href: "/dashboard/overview", icon: Grid3x3, description: "Dashboard analytics" },
    { title: "Faculty", href: "/dashboard/faculty", icon: Users, description: "Manage faculty" },
    { title: "Schedule", href: "/dashboard/schedule", icon: Calendar, description: "Class schedules" },
    { title: "Subjects", href: "/dashboard/subjects", icon: BookOpen, description: "Subject management" },
    { title: "Institutes", href: "/dashboard/institutes", icon: Building, description: "Institute details" },
  ];

  return (
    <div className="container max-w-5xl py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        {/* Header with Icon */}
        <div className="text-center space-y-6">
          <motion.div 
            className="flex justify-center"
            animate={{ 
              y: [0, -10, 0],
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <div className="relative">
              <FileQuestion className="h-24 w-24 text-muted-foreground/40" />
              <div className="absolute -bottom-2 -right-2 h-10 w-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                <span className="text-lg font-bold text-orange-600">!</span>
              </div>
            </div>
          </motion.div>

          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Dashboard Page Not Found</h1>
            <p className="text-muted-foreground text-lg max-w-[500px] mx-auto">
              This dashboard section doesn't exist or you don't have permission to access it.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-center flex-wrap">
          <Button 
            variant="outline" 
            onClick={() => router.back()}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>
          
          <Button asChild className="gap-2">
            <Link href="/dashboard">
              <Home className="h-4 w-4" />
              Dashboard Home
            </Link>
          </Button>
        </div>

        {/* Available Dashboard Pages */}
        <div className="space-y-4">
          <div className="text-center">
            <h2 className="text-lg font-semibold mb-2">Available Dashboard Pages</h2>
            <p className="text-sm text-muted-foreground">Here are some pages you can navigate to:</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dashboardPages.map((page, index) => (
              <motion.div
                key={page.href}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 * (index + 1) }}
              >
                <Link href={page.href}>
                  <Card className="hover:shadow-md transition-all hover:border-primary/50 cursor-pointer h-full">
                    <CardHeader className="flex flex-row items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <page.icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 text-left">
                        <CardTitle className="text-sm">{page.title}</CardTitle>
                        <CardDescription className="text-xs mt-1">
                          {page.description}
                        </CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Help Section */}
        <Card className="bg-muted/50">
          <CardHeader className="text-center">
            <CardTitle className="text-base">Need Help?</CardTitle>
            <CardDescription className="text-sm">
              If you believe this is an error or need assistance, please contact your system administrator
              or check if you have the necessary permissions to access this resource.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Error Info */}
        <div className="text-center text-xs text-muted-foreground">
          <p>Error 404 | Path: {typeof window !== 'undefined' ? window.location.pathname : ''}</p>
        </div>
      </motion.div>
    </div>
  );
}