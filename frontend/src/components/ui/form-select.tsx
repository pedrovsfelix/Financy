import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormSelectProps {
  id?: string;
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  options: FormSelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
}

export function FormSelect({
  id,
  label,
  placeholder = "Selecione uma opção",
  helperText,
  error,
  leftIcon,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
  containerClassName,
}: FormSelectProps) {
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const [open, setOpen] = React.useState(false);

  const hasValue = Boolean(value && value.length > 0);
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

      <SelectPrimitive.Root
        open={open}
        onOpenChange={setOpen}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          id={triggerId}
          aria-invalid={hasError || undefined}
          className={cn(
            "flex h-12 w-full items-center justify-between gap-3 rounded-lg border bg-white px-3 py-[14px] text-base font-normal leading-[18px] text-gray-800 outline-none transition-colors data-[placeholder]:text-gray-400 disabled:cursor-not-allowed disabled:text-black",
            borderColorClass,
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
              <SelectPrimitive.Value placeholder={placeholder} />
            </span>
          </span>

          <SelectPrimitive.Icon asChild>
            {open ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-gray-600" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-gray-600" />
            )}
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-gray-200 bg-white p-1.5 text-gray-800 shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          >
            <SelectPrimitive.Viewport className="p-0.5">
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="relative flex w-full cursor-pointer select-none items-center justify-between rounded-md py-2.5 pl-3 pr-9 text-sm font-normal text-gray-700 outline-none transition-colors hover:bg-gray-100 focus:bg-gray-100 data-[state=checked]:font-medium data-[state=checked]:text-gray-800 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                >
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <span className="absolute right-3 flex h-4 w-4 items-center justify-center">
                    <SelectPrimitive.ItemIndicator>
                      <Check className="h-4 w-4 text-success" />
                    </SelectPrimitive.ItemIndicator>
                  </span>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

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
