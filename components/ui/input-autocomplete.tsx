"use client";

import * as React from "react";
import { Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface InputAutocompleteOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  [key: string]: any;
}

interface InputAutocompleteProps {
  options: InputAutocompleteOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  loading?: boolean;
  renderOption?: (option: InputAutocompleteOption) => React.ReactNode;
}

export function InputAutocomplete({
  options = [],
  value,
  onValueChange,
  placeholder = "Type to search...",
  emptyText = "No results found.",
  disabled = false,
  className,
  loading = false,
  renderOption,
}: InputAutocompleteProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState("");
  const [displayValue, setDisplayValue] = React.useState("");

  // Find the selected option
  const selectedOption = React.useMemo(() => {
    return options.find((option) => option.value === value);
  }, [options, value]);

  // Update display value when value or options change
  React.useEffect(() => {
    if (selectedOption) {
      setDisplayValue(selectedOption.label);
      setSearchValue(selectedOption.label);
    } else if (!value) {
      setDisplayValue("");
      setSearchValue("");
    }
  }, [selectedOption, value]);

  // Filter options based on search
  const filteredOptions = React.useMemo(() => {
    if (!searchValue) return options;
    
    return options.filter((option) =>
      option.label.toLowerCase().includes(searchValue.toLowerCase()) ||
      (option.description && option.description.toLowerCase().includes(searchValue.toLowerCase())) ||
      (option.badge && option.badge.toLowerCase().includes(searchValue.toLowerCase()))
    );
  }, [options, searchValue]);

  const handleSelect = (selectedValue: string) => {
    const option = options.find(opt => opt.value === selectedValue);
    if (option) {
      setDisplayValue(option.label);
      setSearchValue(option.label);
      onValueChange?.(selectedValue);
      setOpen(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setSearchValue(inputValue);
    setDisplayValue(inputValue);
    
    // If input is cleared, clear the selection
    if (!inputValue) {
      onValueChange?.("");
    }
    
    // Open dropdown when typing
    if (inputValue && !open) {
      setOpen(true);
    }
  };

  const handleInputFocus = () => {
    setOpen(true);
  };

  const handleInputBlur = () => {
    // Let the Popover handle closing automatically
    // The onOpenChange handler will restore the value if needed
  };

  return (
    <div className="relative w-full">
      <Popover open={open} onOpenChange={(newOpen) => {
        if (!newOpen) {
          // If no valid selection, restore the selected value
          if (selectedOption && searchValue !== selectedOption.label) {
            setDisplayValue(selectedOption.label);
            setSearchValue(selectedOption.label);
          }
        }
        setOpen(newOpen);
      }}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            <Input
              value={displayValue}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              placeholder={placeholder}
              disabled={disabled || loading}
              className={cn("pl-9", className)}
              autoComplete="off"
            />
          </div>
        </PopoverTrigger>
        <PopoverContent 
          className="w-[var(--radix-popover-trigger-width)] p-0" 
          align="start"
          side="bottom"
          sideOffset={4}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <Command>
            <CommandList>
              <CommandEmpty>
                {loading ? "Loading..." : emptyText}
              </CommandEmpty>
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={handleSelect}
                    onMouseDown={(e) => e.preventDefault()}
                    className="flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex-1">
                      {renderOption ? (
                        renderOption(option)
                      ) : (
                        <div className="flex flex-col">
                          <span className="font-medium">{option.label}</span>
                          {(option.description || option.badge) && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                              {option.description && <span>{option.description}</span>}
                              {option.badge && (
                                <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-xs">
                                  {option.badge}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {value === option.value && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}