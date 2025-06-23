"use client"

import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface StatusSwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
  activeText?: string
  inactiveText?: string
  className?: string
  id?: string
}

export function StatusSwitch({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  activeText = "Active",
  inactiveText = "Inactive",
  className,
  id = "status-switch"
}: StatusSwitchProps) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
      />
      {label && (
        <Label
          htmlFor={id}
          className={cn(
            "cursor-pointer select-none",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          {label}
        </Label>
      )}
      <span
        className={cn(
          "text-sm font-medium",
          checked ? "text-green-600 dark:text-green-400" : "text-gray-500",
          disabled && "opacity-50"
        )}
      >
        {checked ? activeText : inactiveText}
      </span>
    </div>
  )
}