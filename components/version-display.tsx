"use client";

import { useEffect, useState } from "react";
import { BUILD_VERSION, getVersionString } from "@/src/lib/version";

export function VersionDisplay() {
  const [apiVersion, setApiVersion] = useState<string | null>(null);

  useEffect(() => {
    // Fetch API version
    fetch("/api/version")
      .then(res => res.json())
      .then(data => {
        if (data.data && data.data.version) {
          setApiVersion(`v${data.data.version} - ${new Date(data.data.buildTime).toLocaleString()}`);
        }
      })
      .catch(() => {
        // API version endpoint might not exist yet
      });
  }, []);

  return (
    <div className="fixed bottom-2 right-2 text-xs text-muted-foreground bg-background/80 backdrop-blur-sm rounded px-2 py-1 border">
      <div>Frontend: {getVersionString()}</div>
      {apiVersion && <div>Backend: {apiVersion}</div>}
      <div className="text-[10px] opacity-70">Env: {BUILD_VERSION.environment}</div>
    </div>
  );
}