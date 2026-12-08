import * as React from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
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
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  id?: string;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  options: ComboboxOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
}

export function Combobox({
  id,
  label,
  placeholder = "Selecione...",
  searchPlaceholder = "Buscar...",
  emptyMessage = "Nenhum resultado encontrado.",
  helperText,
  error,
  leftIcon,
  options,
  value,
  onValueChange,
  disabled = false,
  className,
  containerClassName,
}: ComboboxProps) {
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const [open, setOpen] = React.useState(false);

  const selectedOption = options.find((option) => option.value === value);
  const hasValue = Boolean(selectedOption);
  const hasError = Boolean(error);

  const labelColorClass = disabled
    ? "text-gray-400"
    : hasError
      ? "text-danger"
      : open
        ? "text-brand-base"
        : "text-gray-700";

  const iconColorClass = disabled
    ? "text-gray-400"
    : hasError
      ? "text-danger"
      : open
        ? "text-brand-base"
        : hasValue
          ? "text-gray-800"
          : "text-gray-400";

  const borderColorClass = disabled
    ? "border-gray-300 opacity-50"
    : hasError
      ? "border-danger"
      : open
        ? "border-brand-base"
        : "border-gray-300";

  return (
    <div className={cn("flex w-full flex-col", containerClassName)}>
      {label && (
        <label
          htmlFor={triggerId}
          className={cn(
            "mb-2 text-sm font-medium leading-5 tracking-normal transition-colors",
            labelColorClass,
          )}
        >
          {label}
        </label>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={triggerId}
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-invalid={hasError || undefined}
            disabled={disabled}
            className={cn(
              "flex h-12 w-full items-center justify-between gap-3 rounded-lg border bg-white px-3 py-[14px] text-left text-base font-normal leading-[18px] outline-none transition-colors disabled:cursor-not-allowed disabled:text-black",
              borderColorClass,
              hasValue ? "text-gray-800" : "text-gray-400",
              className,
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-3">
              {leftIcon && (
                <span
                  className={cn(
                    "flex shrink-0 items-center justify-center transition-colors [&_svg]:size-4",
                    iconColorClass,
                  )}
                >
                  {leftIcon}
                </span>
              )}
              <span className="truncate">
                {selectedOption ? selectedOption.label : placeholder}
              </span>
            </span>

            {open ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-gray-600" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-gray-600" />
            )}
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          sideOffset={6}
          className="w-[var(--radix-popover-trigger-width)] border-gray-200 bg-white p-0 shadow-md"
        >
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList>
              <CommandEmpty>{emptyMessage}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => {
                  const isSelected = option.value === value;
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.label}
                      disabled={option.disabled}
                      onSelect={() => {
                        onValueChange?.(option.value === value ? "" : option.value);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer items-center justify-between py-2.5 text-sm text-gray-700"
                    >
                      <span className={cn(isSelected && "font-medium text-gray-800")}>
                        {option.label}
                      </span>
                      <Check
                        className={cn(
                          "h-4 w-4 text-success",
                          isSelected ? "opacity-100" : "opacity-0",
                        )}
                      />
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {(error || helperText) && (
        <p
          className={cn(
            "mt-2 text-xs leading-4",
            hasError ? "text-danger" : "text-gray-500",
          )}
        >
          {error ?? helperText}
        </p>
      )}
    </div>
  );
}
