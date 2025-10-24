"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, WifiOff, AlertCircle, AlertTriangle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { useAuthStore } from "@/lib/store";

// Form validation schema
const loginFormSchema = z.object({
  email: z.string().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export function LoginForm() {
  const router = useRouter();
  const { login, isLoading, error, clearError, clearLoadingAfterLogin } =
    useAuthStore();

  // Debug log to see error state
  console.log("Current error state:", error);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [showForgotPasswordDialog, setShowForgotPasswordDialog] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Check API health on component mount
  useEffect(() => {
    const checkApi = async () => {
      try {
        const response = await fetch("/api/auth/health");
        if (!response.ok) {
          setApiError("Cannot connect to server");
        }
      } catch (error) {
        setApiError("Backend server is not running. Start it with: ./mvnw spring-boot:run");
      }
    };
    checkApi();
  }, []);

  // Clear error when component unmounts
  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  // Clear error when user types (but only after they start typing)
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      // Only clear errors if the user is actually typing (name will be defined)
      if (name) {
        if (error) {
          clearError();
        }
        if (apiError) {
          setApiError(null);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, error, clearError, apiError]);

  const onSubmit = async (data: LoginFormValues) => {
    // Clear any API connection errors before attempting login
    setApiError(null);

    await login(data.email.trim(), data.password);

    // Check if login was successful by checking the auth state
    const { isAuthenticated, user, error: loginError } = useAuthStore.getState();

    // Log for debugging
    console.log("Login result:", { isAuthenticated, user, error: loginError });
    if (isAuthenticated && user) {
      // Show redirecting state
      setIsRedirecting(true);

      // Redirect based on user role
      if (user.role === "FACULTY") {
        router.push("/faculty/dashboard");
      } else if (user.role === "PROGRAM_ADMIN") {
        router.push("/program-administrator");
      } else if (user.role === "FINANCE") {
        router.push("/finance/dashboard");
      } else if (user.role === "DEAN") {
        router.push("/dean/dashboard");
      } else {
        router.push("/dashboard/overview");
      }

      // Clear loading state after a delay to allow for smooth transition
      setTimeout(() => {
        clearLoadingAfterLogin();
        setIsRedirecting(false);
      }, 1500); // 1.5 second delay for smooth UX
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Simple API connection error above inputs */}
        {apiError && (
          <div className="flex items-center gap-2 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
            <WifiOff className="h-4 w-4 flex-shrink-0" />
            <span>{apiError}</span>
          </div>
        )}

        {error && !apiError && (
          <div className={`flex items-center gap-2 p-3 text-sm border rounded-md ${
            error.includes("maintenance")
              ? "text-yellow-700 bg-yellow-50 border-yellow-200"
              : "text-red-600 bg-red-50 border-red-200"
          }`}>
            {error.includes("maintenance") ? (
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
            )}
            <span>{error.includes("maintenance") ? error : "Invalid Credentials"}</span>
          </div>
        )}

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email or Username</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter your email or username"
                  {...field}
                  disabled={isLoading || isRedirecting}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Password</FormLabel>
                <button
                  type="button"
                  onClick={() => setShowForgotPasswordDialog(true)}
                  className="text-xs text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <FormControl>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...field}
                    disabled={isLoading || isRedirecting}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading || isRedirecting}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="sr-only">
                      {showPassword ? "Hide password" : "Show password"}
                    </span>
                  </Button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button className="w-full" type="submit" disabled={isLoading || isRedirecting}>
          {isRedirecting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Redirecting to dashboard...
            </>
          ) : isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </Button>
      </form>

      <Dialog open={showForgotPasswordDialog} onOpenChange={setShowForgotPasswordDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Password Reset</DialogTitle>
            <DialogDescription className="pt-3">
              Please contact your system administrator to reset your credentials.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-2">
            <Button onClick={() => setShowForgotPasswordDialog(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Form>
  );
}
