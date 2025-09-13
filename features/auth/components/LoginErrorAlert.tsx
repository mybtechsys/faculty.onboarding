"use client";

import { AlertCircle, Lock, Mail, PhoneCall, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface LoginErrorAlertProps {
  error: string;
  onRetry?: () => void;
}

interface ErrorDetails {
  title: string;
  description: string;
  suggestions?: string[];
  actions?: Array<{
    label: string;
    href?: string;
    onClick?: () => void;
  }>;
  icon: React.ComponentType<{ className?: string }>;
}

const getErrorDetails = (error: string): ErrorDetails => {
  const errorLower = error.toLowerCase();

  // Invalid credentials
  if (errorLower.includes("invalid") || errorLower.includes("incorrect") || errorLower.includes("401")) {
    return {
      title: "Invalid Login Credentials",
      description: "The username/email or password you entered is incorrect.",
      suggestions: [
        "Check that Caps Lock is turned off",
        "Verify you're using the correct email or username",
        "Ensure there are no extra spaces in your credentials",
        "Try resetting your password if you've forgotten it",
      ],
      actions: [
        { label: "Reset Password", href: "/forgot-password" },
        { label: "Contact Support", href: "mailto:support@faculty.edu" },
      ],
      icon: Lock,
    };
  }

  // Account disabled
  if (errorLower.includes("disabled") || errorLower.includes("403")) {
    return {
      title: "Account Disabled",
      description: "Your account has been temporarily disabled.",
      suggestions: [
        "This may be due to security reasons or administrative action",
        "Contact your administrator to reactivate your account",
      ],
      actions: [
        { label: "Contact Administrator", href: "mailto:admin@faculty.edu" },
        { label: "Call Support", href: "tel:+1234567890" },
      ],
      icon: AlertCircle,
    };
  }

  // Rate limiting
  if (errorLower.includes("too many") || errorLower.includes("rate limit")) {
    return {
      title: "Too Many Login Attempts",
      description: "You've exceeded the maximum number of login attempts.",
      suggestions: [
        "Please wait a few minutes before trying again",
        "If you've forgotten your password, use the reset option",
      ],
      actions: [
        { label: "Reset Password", href: "/forgot-password" },
      ],
      icon: RefreshCw,
    };
  }

  // Network/Connection errors - Server not running
  if (errorLower.includes("failed to connect") || 
      errorLower.includes("cannot connect") ||
      errorLower.includes("server may be down") ||
      errorLower.includes("server is running")) {
    return {
      title: "Server Connection Failed",
      description: "Unable to connect to the backend server.",
      suggestions: [
        "Ensure the backend API server is running on port 5050",
        "Run: cd faculty.onboarding.api && ./mvnw spring-boot:run",
        "Check that MySQL database is running",
        "Verify no firewall is blocking port 5050",
      ],
      actions: [
        { label: "Retry Connection", onClick: () => window.location.reload() },
        { label: "Contact Support", href: "mailto:support@faculty.edu" },
      ],
      icon: WifiOff,
    };
  }

  // General Network/Connection errors
  if (errorLower.includes("network") || errorLower.includes("connection") || errorLower.includes("500")) {
    return {
      title: "Connection Problem",
      description: "We're having trouble connecting to our servers.",
      suggestions: [
        "Check your internet connection",
        "Try refreshing the page",
        "If the problem persists, our servers might be experiencing issues",
      ],
      actions: [
        { label: "Try Again", onClick: () => window.location.reload() },
        { label: "System Status", href: "/status" },
      ],
      icon: WifiOff,
    };
  }

  // Email not verified
  if (errorLower.includes("verify") || errorLower.includes("verification")) {
    return {
      title: "Email Not Verified",
      description: "Please verify your email address before logging in.",
      suggestions: [
        "Check your inbox for the verification email",
        "Check your spam/junk folder",
        "Request a new verification email if needed",
      ],
      actions: [
        { label: "Resend Verification", href: "/resend-verification" },
        { label: "Contact Support", href: "mailto:support@faculty.edu" },
      ],
      icon: Mail,
    };
  }

  // Default/Generic error
  return {
    title: "Login Failed",
    description: error || "An unexpected error occurred during login.",
    suggestions: [
      "Please try again in a moment",
      "If the problem persists, contact support",
    ],
    actions: [
      { label: "Contact Support", href: "mailto:support@faculty.edu" },
    ],
    icon: AlertCircle,
  };
};

export function LoginErrorAlert({ error, onRetry }: LoginErrorAlertProps) {
  const errorDetails = getErrorDetails(error);
  const Icon = errorDetails.icon;

  return (
    <div className="relative w-full rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
      <div className="flex gap-3">
        <Icon className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <h5 className="font-semibold text-red-900 text-base">
            {errorDetails.title}
          </h5>
          <div className="space-y-3">
            <p className="text-sm text-red-800">{errorDetails.description}</p>
            
            {errorDetails.suggestions && errorDetails.suggestions.length > 0 && (
              <div className="space-y-1">
                <p className="text-sm font-medium text-red-900">Helpful tips:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  {errorDetails.suggestions.map((suggestion, index) => (
                    <li key={index} className="text-sm text-red-700">
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {errorDetails.actions && errorDetails.actions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {errorDetails.actions.map((action, index) => (
                  action.href ? (
                    <Link key={index} href={action.href}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-red-300 bg-white hover:bg-red-100 text-red-700"
                      >
                        {action.label}
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      onClick={action.onClick || onRetry}
                      className="border-red-300 bg-white hover:bg-red-100 text-red-700"
                    >
                      {action.label}
                    </Button>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}