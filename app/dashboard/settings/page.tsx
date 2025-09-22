"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Settings, 
  Tag, 
  Users, 
  Building2, 
  Shield,
  Database,
  Bell,
  Calendar
} from "lucide-react";
import Link from "next/link";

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
        name: "Academic Years",
        description: "Manage academic year periods for curriculum and sections",
        href: "/dashboard/settings/effectivity-years",
        icon: Calendar,
      },
    ]
  },
  {
    title: "User Management",
    description: "Configure user roles and permissions",
    items: [
      {
        name: "User Roles",
        description: "Manage user roles and permissions",
        href: "/dashboard/settings/roles",
        icon: Shield,
        disabled: true,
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
      {
        name: "Notifications",
        description: "Configure system notifications",
        href: "/dashboard/settings/notifications",
        icon: Bell,
        disabled: true,
      },
    ]
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your system configuration and preferences
        </p>
      </div>
      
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