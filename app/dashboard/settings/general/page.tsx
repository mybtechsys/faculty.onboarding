"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Save, RotateCcw, Image as ImageIcon, AlertCircle, MapPin, Mail, Phone, Globe } from "lucide-react";
import { useSettingsStore } from "@/lib/store/settings-store";
import { toast } from "sonner";

export default function GeneralSettingsPage() {
  const {
    leftLogoUrl,
    institutionName,
    institutionAddress,
    institutionEmail,
    institutionPhone,
    institutionWebsite,
    vpName,
    vpTitle,
    setLeftLogoUrl,
    setInstitutionName,
    setInstitutionAddress,
    setInstitutionEmail,
    setInstitutionPhone,
    setInstitutionWebsite,
    setVpName,
    setVpTitle,
    loadSettings,
    saveSettings,
    resetToDefaults,
    isLoading,
  } = useSettingsStore();

  const [isSaving, setIsSaving] = useState(false);
  const [leftLogoPreview, setLeftLogoPreview] = useState<string>("");

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Update preview when URL changes
  useEffect(() => {
    setLeftLogoPreview(leftLogoUrl);
  }, [leftLogoUrl]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveSettings();
      toast.success("Settings saved successfully");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    resetToDefaults();
    toast.success("Settings reset to defaults");
  };

  const validateUrl = (url: string) => {
    if (!url) return true;
    return url.startsWith("/") || url.startsWith("http://") || url.startsWith("https://");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">General Settings</h1>
        <p className="text-muted-foreground">
          Configure system-wide settings and branding
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Branding Settings</CardTitle>
          <CardDescription>
            Configure logos and institution name for PDF exports
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Logo URL can be either a local path (starting with /) or an external URL (https://).
              Image should be square for best results. The right logo is configured per program.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            {/* Left Logo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="leftLogo">Institution Logo URL (Left Side)</Label>
                <Input
                  id="leftLogo"
                  type="text"
                  placeholder="/brand/print-logo.png or https://..."
                  value={leftLogoUrl}
                  onChange={(e) => setLeftLogoUrl(e.target.value)}
                  className={!validateUrl(leftLogoUrl) ? "border-red-500" : ""}
                />
                {!validateUrl(leftLogoUrl) && (
                  <p className="text-sm text-red-500 mt-1">
                    URL must start with / or https://
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  This logo appears on the left side of PDF exports
                </p>
              </div>

              <div className="border rounded-lg p-4 bg-muted/30">
                <Label className="text-sm">Logo Preview</Label>
                <div className="mt-2 flex items-center justify-center h-32">
                  {leftLogoPreview && validateUrl(leftLogoPreview) ? (
                    <img
                      src={leftLogoPreview}
                      alt="Left logo preview"
                      className="max-h-full max-w-full object-contain"
                      onError={() => setLeftLogoPreview("")}
                    />
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center">
                      <ImageIcon className="h-12 w-12 mb-2" />
                      <span className="text-sm">No preview available</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Institution Name */}
          <div className="space-y-2">
            <Label htmlFor="institutionName">Institution Name</Label>
            <Input
              id="institutionName"
              type="text"
              placeholder="Enter institution name"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              This name will appear on all PDF exports and reports
            </p>
          </div>

          {/* Contact Information Section */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-lg font-semibold">Contact Information</h3>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="institutionAddress" className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Physical Address
              </Label>
              <Input
                id="institutionAddress"
                type="text"
                placeholder="Enter institution address"
                value={institutionAddress}
                onChange={(e) => setInstitutionAddress(e.target.value)}
              />
            </div>

            {/* Email and Phone Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="institutionEmail" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Contact Email
                </Label>
                <Input
                  id="institutionEmail"
                  type="email"
                  placeholder="email@example.com"
                  value={institutionEmail}
                  onChange={(e) => setInstitutionEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="institutionPhone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Contact Phone
                </Label>
                <Input
                  id="institutionPhone"
                  type="text"
                  placeholder="+63 123 456 7890"
                  value={institutionPhone}
                  onChange={(e) => setInstitutionPhone(e.target.value)}
                />
              </div>
            </div>

            {/* Website */}
            <div className="space-y-2">
              <Label htmlFor="institutionWebsite" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Website
              </Label>
              <Input
                id="institutionWebsite"
                type="text"
                placeholder="www.example.edu.ph"
                value={institutionWebsite}
                onChange={(e) => setInstitutionWebsite(e.target.value)}
              />
            </div>
          </div>

          {/* Signature Settings Section */}
          <div className="space-y-4 border-t pt-4">
            <h3 className="text-lg font-semibold">Signature Settings (PDF Exports)</h3>
            <p className="text-sm text-muted-foreground">
              Configure the Vice President signature information for faculty schedule PDFs
            </p>

            {/* VP Name and Title Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vpName">Vice President Name</Label>
                <Input
                  id="vpName"
                  type="text"
                  placeholder="e.g., DR. AIDA S. RAMOS"
                  value={vpName}
                  onChange={(e) => setVpName(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Full name with credentials
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vpTitle">Vice President Title</Label>
                <Input
                  id="vpTitle"
                  type="text"
                  placeholder="e.g., VP for Academic Affairs and Research"
                  value={vpTitle}
                  onChange={(e) => setVpTitle(e.target.value)}
                />
                <p className="text-sm text-muted-foreground">
                  Position/designation
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={isLoading || isSaving}
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset to Defaults
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading || isSaving || !validateUrl(leftLogoUrl)}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Settings
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}