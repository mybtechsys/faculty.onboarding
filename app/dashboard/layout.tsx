import type React from "react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { VersionDisplay } from "@/components/version-display";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
