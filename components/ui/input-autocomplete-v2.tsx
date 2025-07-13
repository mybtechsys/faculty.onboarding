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
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Find the selected option
  const selectedOption = React.useMemo(() => {
    return options.find((option) => option.value === value);
  }, [options, value]);

  // Update search value when selected option changes
  React.useEffect(() => {
    if (selectedOption) {
      setSearchValue(selectedOption.label);
    } else if (!value) {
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
      setSearchValue(option.label);
      onValueChange?.(selectedValue);
    }
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setSearchValue(inputValue);
    
    // If input is cleared, clear the selection
    if (!inputValue) {
      onValueChange?.("");
    }
    
    // Open dropdown when typing
    if (!open) {
      setOpen(true);
    }
  };

  const handleInputFocus = () => {
    setOpen(true);
  };

  const handleInputClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className="relative w-full">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <PopoverTrigger asChild>
            <Input
              ref={inputRef}
              value={searchValue}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onClick={handleInputClick}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled || loading}
              className={cn("pl-9", className)}
              autoComplete="off"
              role="combobox"
              aria-expanded={open}
              aria-autocomplete="list"
            />
          </PopoverTrigger>
        </div>
        <PopoverContent 
          className="w-[var(--radix-popover-trigger-width)] p-0" 
          align="start"
          side="bottom"
          sideOffset={4}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            // Don't close if clicking on the input itself
            if (e.target === inputRef.current) {
              e.preventDefault();
            }
          }}
        >
          <Command shouldFilter={false}>
            <CommandList>
              <CommandEmpty>
                {loading ? "Loading..." : emptyText}
              </CommandEmpty>
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => handleSelect(option.value)}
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
      </div>
    </Popover>
  );
}