"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Settings,
  Tag,
  Calendar,
  AlertTriangle,
  AlertCircle,
  MapPin
} from "lucide-react";
import Link from "next/link";
import { useSettingsStore } from "@/lib/store/settings-store";
import { toast } from "sonner";

const settingsCategories = [
  {
    title: "System Configuration",
    description: "Manage system-wide settings and configurations",
    items: [
      {
        name: "Designations",
        description: "Manage faculty designations and positions",
        href: "/dashboard/settings/designations",
        icon: Tag,
      },
      {
        name: "Locations",
        description: "Manage campus locations for institutes and rooms",
        href: "/dashboard/settings/locations",
        icon: MapPin,
      },
      {
        name: "Academic Years",
        description: "Manage academic year periods for curriculum and sections",
        href: "/dashboard/settings/effectivity-years",
        icon: Calendar,
      },
    ]
  },
  {
    title: "System Settings",
    description: "General system configuration",
    items: [
      {
        name: "General",
        description: "Basic system settings and branding",
        href: "/dashboard/settings/general",
        icon: Settings,
        disabled: false,
      },
    ]
  },
];

export default function SettingsPage() {
  const {
    maintenanceMode,
    setMaintenanceMode,
    loadSettings,
    saveSettings,
    isLoading,
  } = useSettingsStore();

  const [isSaving, setIsSaving] = useState(false);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleMaintenanceToggle = async (checked: boolean) => {
    setMaintenanceMode(checked);
    setIsSaving(true);
    try {
      await saveSettings();
      toast.success(checked ? "Maintenance mode enabled" : "Maintenance mode disabled");
    } catch (error) {
      toast.error("Failed to update maintenance mode");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your system configuration and preferences
        </p>
      </div>

      {/* Maintenance Mode Card */}
      <Card className={maintenanceMode ? "border-yellow-500/50" : ""}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className={`h-5 w-5 ${maintenanceMode ? "text-yellow-500" : "text-muted-foreground"}`} />
            System Maintenance Mode
          </CardTitle>
          <CardDescription>
            Control access to the system for non-administrator users
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {maintenanceMode && (
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <strong>Maintenance mode is currently active.</strong> Only administrators can log in to the system. All other users will see a maintenance message.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="maintenance-mode" className="text-base">Enable Maintenance Mode</Label>
              <p className="text-sm text-muted-foreground">
                When enabled, only administrators will be able to access the system. Non-admin users will see a "System is under maintenance" message on the login page.
              </p>
            </div>
            <Switch
              id="maintenance-mode"
              checked={maintenanceMode}
              onCheckedChange={handleMaintenanceToggle}
              disabled={isLoading || isSaving}
            />
          </div>

          {!maintenanceMode && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Maintenance mode is currently <strong>disabled</strong>. All users can access the system normally.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6">
        {settingsCategories.map((category) => (
          <div key={category.title} className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold">{category.title}</h2>
              <p className="text-sm text-muted-foreground">{category.description}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {category.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.name} className={item.disabled ? "opacity-50" : "hover:shadow-md transition-shadow"}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center space-x-2">
                        <Icon className="h-5 w-5 text-primary" />
                        <CardTitle className="text-base">{item.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <CardDescription className="text-sm">
                        {item.description}
                      </CardDescription>
                      {item.disabled ? (
                        <Button variant="outline" disabled className="w-full">
                          Coming Soon
                        </Button>
                      ) : (
                        <Button asChild variant="outline" className="w-full">
                          <Link href={item.href}>
                            Configure
                          </Link>
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}