import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

export type Option = {
  label: string;
  value: string;
  description?: string;
};

interface MultiSelectProps {
  options: Option[];
  selectedValues: string[];
  onSelect: (values: string[]) => void;
  placeholder?: string;
  maxSelected?: number;
}

export function MultiSelect({
  options,
  selectedValues,
  onSelect,
  placeholder = "Select items...",
  maxSelected = 8,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const handleUnselect = (value: string) => {
    onSelect(selectedValues.filter((v) => v !== value));
  };

  return (
    <div className="w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={`w-full justify-between hover:bg-white bg-white min-h-[3rem] h-auto p-3 shadow-sm border-slate-200 transition-all ${
              selectedValues.length > 0 ? "items-start" : "items-center"
            }`}
          >
            {selectedValues.length > 0 ? (
              <div className="flex flex-wrap gap-2 text-left w-full pr-6">
                {selectedValues.map((val) => {
                  const option = options.find((o) => o.value === val);
                  return (
                    <Badge
                      key={val}
                      variant="secondary"
                      className="bg-slate-100 text-slate-800 hover:bg-slate-200 px-2 py-1 flex items-center font-medium"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUnselect(val);
                      }}
                    >
                      {option?.label}
                      <button
                        className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-slate-300 p-0.5"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleUnselect(val);
                          }
                        }}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleUnselect(val);
                        }}
                      >
                        <X className="h-3 w-3 text-slate-500 hover:text-slate-700" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
            ) : (
              <span className="text-slate-500 px-1 font-normal">{placeholder}</span>
            )}
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50 absolute right-4 top-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width] p-0 rounded-xl overflow-hidden shadow-xl" align="start">
          <Command className="w-full">
            <CommandInput placeholder="Search posts..." className="border-none focus:ring-0" />
            <CommandList className="max-h-64 overflow-y-auto w-full p-1">
              <CommandEmpty className="p-4 text-center text-sm text-slate-500">
                No matching posts found.
              </CommandEmpty>
              <CommandGroup className="w-full">
                {options.map((option) => {
                  const isSelected = selectedValues.includes(option.value);
                  const isMaxedOut = !isSelected && selectedValues.length >= maxSelected;
                  return (
                    <CommandItem
                      key={option.value}
                      value={`${option.label} ${option.description || ''}`}
                      onSelect={() => {
                        if (isSelected) {
                          handleUnselect(option.value);
                        } else if (!isMaxedOut) {
                          onSelect([...selectedValues, option.value]);
                        }
                      }}
                      disabled={isMaxedOut}
                      className={cn(
                        "rounded-lg my-0.5 px-3 py-2 cursor-pointer w-full flex items-center gap-2",
                        isSelected ? "bg-slate-50/50" : "",
                        isMaxedOut && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <div className={cn(
                        "flex h-4 w-4 items-center justify-center rounded-sm border",
                        isSelected ? "bg-primary border-primary text-primary-foreground" : "border-slate-300 opacity-50"
                      )}>
                        <Check className={cn("h-3 w-3", isSelected ? "opacity-100" : "opacity-0")} />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-900">{option.label}</span>
                        {option.description && (
                          <span className="text-xs text-slate-500">{option.description}</span>
                        )}
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
