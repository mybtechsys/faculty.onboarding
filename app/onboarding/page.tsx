"use client";

import type React from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    officeLocation: "",
    officeHours: "",
    phoneNumber: "",
    bio: "",
    researchInterests: "",
    teachingAreas: "",
    profileImage: null,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate form submission
    try {
      // In a real app, you would call your API here
      await new Promise((resolve) => setTimeout(resolve, 1500));
      router.push("/dashboard");
    } catch (error) {
      console.error("Onboarding failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-muted/40 px-4 py-12">
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Complete Your Profile</h1>
          <p className="text-muted-foreground">
            Let&apos;s set up your faculty profile to get started
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  currentStep >= 1
                    ? "bg-primary text-primary-foreground"
                    : "border bg-background"
                }`}
              >
                {currentStep > 1 ? <CheckCircle2 className="h-5 w-5" /> : 1}
              </div>
              <span className="text-sm font-medium">Basic Information</span>
            </div>
            <Separator className="w-12 sm:w-24" />
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  currentStep >= 2
                    ? "bg-primary text-primary-foreground"
                    : "border bg-background"
                }`}
              >
                {currentStep > 2 ? <CheckCircle2 className="h-5 w-5" /> : 2}
              </div>
              <span className="text-sm font-medium">Professional Details</span>
            </div>
            <Separator className="w-12 sm:w-24" />
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  currentStep >= 3
                    ? "bg-primary text-primary-foreground"
                    : "border bg-background"
                }`}
              >
                3
              </div>
              <span className="text-sm font-medium">Review</span>
            </div>
          </div>
        </div>

        <Card>
          <form onSubmit={handleSubmit}>
            {currentStep === 1 && (
              <>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Let&apos;s start with your basic faculty information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      name="title"
                      placeholder="Professor, Associate Professor, etc."
                      value={formData.title}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="officeLocation">Office Location</Label>
                    <Input
                      id="officeLocation"
                      name="officeLocation"
                      placeholder="Building and Room Number"
                      value={formData.officeLocation}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="officeHours">Office Hours</Label>
                    <Input
                      id="officeHours"
                      name="officeHours"
                      placeholder="e.g., Mon/Wed 2-4pm, Tue 10am-12pm"
                      value={formData.officeHours}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      name="phoneNumber"
                      placeholder="Office or contact number"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="ghost" onClick={() => router.push("/")}>
                    Cancel
                  </Button>
                  <Button type="button" onClick={handleNext}>
                    Next <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </>
            )}

            {currentStep === 2 && (
              <>
                <CardHeader>
                  <CardTitle>Professional Details</CardTitle>
                  <CardDescription>
                    Tell us about your professional background and interests
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bio">Biography</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      placeholder="Brief professional biography"
                      rows={4}
                      value={formData.bio}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="researchInterests">
                      Research Interests
                    </Label>
                    <Textarea
                      id="researchInterests"
                      name="researchInterests"
                      placeholder="Your research areas and interests"
                      rows={3}
                      value={formData.researchInterests}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="teachingAreas">Teaching Areas</Label>
                    <Textarea
                      id="teachingAreas"
                      name="teachingAreas"
                      placeholder="Courses and subjects you teach"
                      rows={3}
                      value={formData.teachingAreas}
                      onChange={handleChange}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="ghost" onClick={handleBack}>
                    Back
                  </Button>
                  <Button type="button" onClick={handleNext}>
                    Next <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </>
            )}

            {currentStep === 3 && (
              <>
                <CardHeader>
                  <CardTitle>Review Your Information</CardTitle>
                  <CardDescription>
                    Please review your information before completing your
                    profile
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-medium">Basic Information</h3>
                    <div className="mt-2 rounded-lg border p-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Title
                          </p>
                          <p>{formData.title || "Not provided"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Office Location
                          </p>
                          <p>{formData.officeLocation || "Not provided"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Office Hours
                          </p>
                          <p>{formData.officeHours || "Not provided"}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Phone Number
                          </p>
                          <p>{formData.phoneNumber || "Not provided"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium">Professional Details</h3>
                    <div className="mt-2 rounded-lg border p-4">
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Biography
                          </p>
                          <p className="whitespace-pre-line">
                            {formData.bio || "Not provided"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Research Interests
                          </p>
                          <p className="whitespace-pre-line">
                            {formData.researchInterests || "Not provided"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Teaching Areas
                          </p>
                          <p className="whitespace-pre-line">
                            {formData.teachingAreas || "Not provided"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="ghost" onClick={handleBack}>
                    Back
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Completing...
                      </>
                    ) : (
                      "Complete Profile"
                    )}
                  </Button>
                </CardFooter>
              </>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
}
