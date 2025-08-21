"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface StatusSwitchProps {
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  entityName?: string;
}

export function StatusSwitch({
  checked,
  onToggle,
  disabled = false,
  className,
  id = "status-switch",
}: StatusSwitchProps) {
  const handleToggle = () => {
    // Just call onToggle, don't handle mutationFn here to avoid complexity
    onToggle();
  };

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={handleToggle}
        disabled={disabled}
      />
      <span className={cn("text-sm font-medium", disabled && "opacity-50")}>
        {checked ? "Active" : "Inactive"}
      </span>
    </div>
  );
}
