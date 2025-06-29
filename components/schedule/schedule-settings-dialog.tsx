'use client';

import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Settings, Upload, X, Image as ImageIcon } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ScheduleSettingsDialogProps {
  onSettingsChange?: (settings: ScheduleSettings) => void;
}

export interface ScheduleSettings {
  leftLogo?: string;
  rightLogo?: string;
  institutionName: string;
  departmentName: string;
  programName: string;
}

const DEFAULT_SETTINGS: ScheduleSettings = {
  institutionName: 'Dalubhasaang Politekniko ng Lungsod ng Baliwag',
  departmentName: 'INSTITUTE OF ARTS AND SCIENCES',
  programName: 'PROGRAM NAME',
};

export function ScheduleSettingsDialog({ onSettingsChange }: ScheduleSettingsDialogProps) {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<ScheduleSettings>(() => {
    // Load from localStorage if available
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('scheduleSettings');
      if (saved) {
        return JSON.parse(saved);
      }
    }
    return DEFAULT_SETTINGS;
  });
  const [leftLogoPreview, setLeftLogoPreview] = useState<string | null>(settings.leftLogo || null);
  const [rightLogoPreview, setRightLogoPreview] = useState<string | null>(settings.rightLogo || null);

  const handleFileUpload = useCallback((file: File, side: 'left' | 'right') => {
    if (file.size > 2 * 1024 * 1024) {
      alert('File size must be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      if (side === 'left') {
        setLeftLogoPreview(base64);
        setSettings(prev => ({ ...prev, leftLogo: base64 }));
      } else {
        setRightLogoPreview(base64);
        setSettings(prev => ({ ...prev, rightLogo: base64 }));
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleRemoveLogo = (side: 'left' | 'right') => {
    if (side === 'left') {
      setLeftLogoPreview(null);
      setSettings(prev => ({ ...prev, leftLogo: undefined }));
    } else {
      setRightLogoPreview(null);
      setSettings(prev => ({ ...prev, rightLogo: undefined }));
    }
  };

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('scheduleSettings', JSON.stringify(settings));
    onSettingsChange?.(settings);
    setOpen(false);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    setLeftLogoPreview(null);
    setRightLogoPreview(null);
    localStorage.removeItem('scheduleSettings');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule PDF Settings</DialogTitle>
          <DialogDescription>
            Configure the appearance of your schedule PDFs
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="logos" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="logos">Logo Management</TabsTrigger>
            <TabsTrigger value="headers">Header Information</TabsTrigger>
          </TabsList>

          <TabsContent value="logos" className="space-y-4 mt-4">
            <Alert>
              <AlertDescription>
                Upload logos to appear on your schedule PDFs. Images should be in PNG or JPG format, max 2MB.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-2 gap-4">
              {/* Left Logo */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Left Logo</CardTitle>
                  <CardDescription>Appears on the top left of the PDF</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col items-center gap-4">
                    {leftLogoPreview ? (
                      <div className="relative">
                        <img
                          src={leftLogoPreview}
                          alt="Left logo preview"
                          className="w-32 h-32 object-contain border rounded"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6"
                          onClick={() => handleRemoveLogo('left')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="w-32 h-32 border-2 border-dashed rounded flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <Label htmlFor="left-logo" className="cursor-pointer">
                      <div className="flex items-center gap-2 text-sm text-primary hover:underline">
                        <Upload className="h-4 w-4" />
                        Upload Logo
                      </div>
                    </Label>
                    <Input
                      id="left-logo"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, 'left');
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Right Logo */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Right Logo</CardTitle>
                  <CardDescription>Appears on the top right of the PDF</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col items-center gap-4">
                    {rightLogoPreview ? (
                      <div className="relative">
                        <img
                          src={rightLogoPreview}
                          alt="Right logo preview"
                          className="w-32 h-32 object-contain border rounded"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6"
                          onClick={() => handleRemoveLogo('right')}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="w-32 h-32 border-2 border-dashed rounded flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <Label htmlFor="right-logo" className="cursor-pointer">
                      <div className="flex items-center gap-2 text-sm text-primary hover:underline">
                        <Upload className="h-4 w-4" />
                        Upload Logo
                      </div>
                    </Label>
                    <Input
                      id="right-logo"
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file, 'right');
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="headers" className="space-y-4 mt-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="institution">Institution Name</Label>
                <Input
                  id="institution"
                  value={settings.institutionName}
                  onChange={(e) => setSettings(prev => ({ ...prev, institutionName: e.target.value }))}
                  placeholder="Enter institution name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department Name</Label>
                <Input
                  id="department"
                  value={settings.departmentName}
                  onChange={(e) => setSettings(prev => ({ ...prev, departmentName: e.target.value }))}
                  placeholder="Enter department name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="program">Program Name (Default)</Label>
                <Input
                  id="program"
                  value={settings.programName}
                  onChange={(e) => setSettings(prev => ({ ...prev, programName: e.target.value }))}
                  placeholder="Enter default program name"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={handleReset}>
            Reset to Defaults
          </Button>
          <div className="space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Settings
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}