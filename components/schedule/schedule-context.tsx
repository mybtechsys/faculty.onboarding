"use client";

import React, { createContext, useContext, ReactNode } from "react";
import type { ScheduleContextConfig, ScheduleViewDto } from "./types";
import type { Schedule } from "@/lib/types";

interface ScheduleContextValue {
  config: ScheduleContextConfig;
  schedules?: Schedule[];
  viewData?: ScheduleViewDto;
  isLoading: boolean;
  error?: Error;
}

const ScheduleContext = createContext<ScheduleContextValue | null>(null);

export function useScheduleContext() {
  const context = useContext(ScheduleContext);
  if (!context) {
    throw new Error("useScheduleContext must be used within ScheduleProvider");
  }
  return context;
}

interface ScheduleProviderProps {
  config: ScheduleContextConfig;
  children: ReactNode;
  schedules?: Schedule[];
  viewData?: ScheduleViewDto;
  isLoading?: boolean;
  error?: Error;
}

export function ScheduleProvider({
  config,
  children,
  schedules,
  viewData,
  isLoading = false,
  error,
}: ScheduleProviderProps) {
  const value: ScheduleContextValue = {
    config,
    schedules,
    viewData,
    isLoading,
    error,
  };

  return (
    <ScheduleContext.Provider value={value}>
      {children}
    </ScheduleContext.Provider>
  );
}