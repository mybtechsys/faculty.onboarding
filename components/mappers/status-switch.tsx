"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface StatusSwitchProps {
  checked: boolean;
  onToggle: () => void;
  mutationFn?: () => Promise<any>;
  disabled?: boolean;
  className?: string;
  id?: string;
  entityName?: string;
  loadingText?: string;
}

export function StatusSwitch({
  checked,
  onToggle,
  mutationFn,
  disabled = false,
  className,
  id = "status-switch",
  entityName,
}: StatusSwitchProps) {
  const isActivating = !checked;

  // Generate default messages based on entityName if provided
  const defaultLoadingText = entityName
    ? `${
        isActivating ? "Activating" : "Deactivating"
      } ${entityName.toLowerCase()}...`
    : "Updating status...";

  const defaultSuccessText = entityName
    ? `${entityName} ${isActivating ? "activated" : "deactivated"} successfully`
    : "Status updated successfully";

  const defaultErrorText = entityName
    ? `Failed to ${
        isActivating ? "activate" : "deactivate"
      } ${entityName.toLowerCase()}`
    : "Failed to update status";

  const handleToggle = async () => {
    if (mutationFn) {
      if (isActivating) {
        // For activation, use success toast
        toast.promise(mutationFn(), {
          loading: defaultLoadingText,
          success: defaultSuccessText,
          error: defaultErrorText,
        });
      } else {
        // For deactivation, use info toast
        const toastId = toast.loading(defaultLoadingText);
        try {
          await mutationFn();
          toast.dismiss(toastId);
          toast.info(defaultSuccessText);
        } catch (error) {
          toast.dismiss(toastId);
          toast.error(defaultErrorText);
        }
      }
    } else {
      onToggle();
    }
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
