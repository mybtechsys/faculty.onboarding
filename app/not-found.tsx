"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileQuestion, Home, ArrowLeft, Search, BookOpen, Users, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function NotFound() {
  const router = useRouter();

  const quickLinks = [
    { title: "Faculty", href: "/dashboard/faculty", icon: Users, description: "Manage faculty members" },
    { title: "Schedule", href: "/dashboard/schedule", icon: Calendar, description: "View class schedules" },
    { title: "Subjects", href: "/dashboard/subjects", icon: BookOpen, description: "Browse subjects" },
  ];

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
      <div className="max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-8"
        >
          {/* Error Icon Animation */}
          <motion.div 
            className="flex justify-center"
            animate={{ 
              rotate: [0, -10, 10, -10, 0],
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              repeatDelay: 3
            }}
          >
            <div className="relative">
              <FileQuestion className="h-32 w-32 text-muted-foreground/30" />
              <motion.div 
                className="absolute -bottom-3 -right-3 h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="text-2xl font-bold text-destructive">404</span>
              </motion.div>
            </div>
          </motion.div>

          {/* Error Message */}
          <div className="space-y-3">
            <h1 className="text-5xl font-bold tracking-tighter bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
              Page Not Found
            </h1>
            <p className="text-lg text-muted-foreground max-w-[600px] mx-auto">
              Oops! The page you're looking for seems to have wandered off. 
              It might have been moved, deleted, or perhaps never existed.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center flex-wrap">
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => router.back()}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Button>
            
            <Button 
              size="lg"
              asChild
              className="gap-2"
            >
              <Link href="/dashboard">
                <Home className="h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>

            <Button 
              variant="secondary" 
              size="lg"
              asChild
              className="gap-2"
            >
              <Link href="/dashboard/search">
                <Search className="h-4 w-4" />
                Search
              </Link>
            </Button>
          </div>

          {/* Quick Links */}
          <div className="pt-8 border-t">
            <h2 className="text-lg font-semibold mb-4">Quick Links</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {quickLinks.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * (index + 1) }}
                >
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                    <Link href={link.href}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                            <link.icon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="text-left">
                            <CardTitle className="text-base">{link.title}</CardTitle>
                            <CardDescription className="text-xs">
                              {link.description}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                    </Link>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Error Details */}
          <div className="text-xs text-muted-foreground space-y-1">
            <p>Error Code: 404 | Resource Not Found</p>
            <p>URL: {typeof window !== 'undefined' ? window.location.pathname : ''}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}