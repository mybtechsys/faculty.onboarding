import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components";
import { Logo } from "@/components/ui/logo";
import { GraduationCap, Users, BookOpen, Award, Info } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background with gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900/20 dark:to-purple-900/20" />

      {/* Animated background shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-purple-300/20 blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-300/20 blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-indigo-300/10 blur-3xl animate-pulse delay-500" />
      </div>

      <div className="relative flex min-h-screen">
        {/* Left side - Branding & Info */}
        <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12">
          <div className="max-w-lg space-y-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Logo size="lg" showText={false} />
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Faculty Onboarding
                  </h1>
                  <p className="text-lg text-muted-foreground">Management System</p>
                </div>
              </div>
            </div>

            <p className="text-lg text-muted-foreground leading-relaxed">
              Welcome to the centralized platform for managing faculty information, academic programs, and institutional resources.
            </p>

            {/* Feature highlights */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg w-fit">
                  <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold">Faculty Management</h3>
                <p className="text-sm text-muted-foreground">Streamline faculty profiles and assignments</p>
              </div>

              <div className="space-y-2">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg w-fit">
                  <GraduationCap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-semibold">Program Administration</h3>
                <p className="text-sm text-muted-foreground">Manage academic programs efficiently</p>
              </div>

              <div className="space-y-2">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg w-fit">
                  <BookOpen className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="font-semibold">Curriculum Planning</h3>
                <p className="text-sm text-muted-foreground">Organize courses and sections</p>
              </div>

              <div className="space-y-2">
                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg w-fit">
                  <Award className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <h3 className="font-semibold">Institute Resources</h3>
                <p className="text-sm text-muted-foreground">Track rooms and facilities</p>
              </div>
            </div>

            {/* Footer text */}
            <div className="pt-8 border-t border-muted">
              <p className="text-sm text-muted-foreground">
                © 2025 Faculty Onboarding System. All rights reserved.
              </p>
              <Link href="/version" className="text-xs text-muted-foreground hover:text-primary mt-2 inline-flex items-center gap-1">
                <Info className="h-3 w-3" />
                Version Info
              </Link>
            </div>
          </div>
        </div>

        {/* Right side - Login Form */}
        <div className="flex w-full lg:w-1/2 items-center justify-center px-4 py-12">
          <Card className="w-full max-w-md shadow-2xl border-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur">
            <CardHeader className="space-y-6 pb-4">
              <div className="lg:hidden flex justify-center">
                <Logo size="lg" showText={false} />
              </div>
              <div className="space-y-2 text-center">
                <CardTitle className="text-3xl font-bold tracking-tight">
                  Welcome Back
                </CardTitle>
                <CardDescription className="text-base">
                  Sign in to your account to continue
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pb-8">
              <LoginForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}