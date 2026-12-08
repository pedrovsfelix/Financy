import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cn } from "@/lib/utils";

export const CATEGORY_COLORS = [
  { value: "#16A34A", label: "Verde" },
  { value: "#2563EB", label: "Azul" },
  { value: "#9333EA", label: "Roxo" },
  { value: "#DB2777", label: "Rosa" },
  { value: "#DC2626", label: "Vermelho" },
  { value: "#EA580C", label: "Laranja" },
  { value: "#CA8A04", label: "Amarelo" },
] as const;

export type CategoryColorHex = (typeof CATEGORY_COLORS)[number]["value"];

export interface ColorRadioGroupProps {
  label?: string;
  error?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (color: string) => void;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
}

export function ColorRadioGroup({
  label = "Cor",
  error,
  value,
  defaultValue = CATEGORY_COLORS[0].value,
  onValueChange,
  disabled = false,
  className,
  containerClassName,
}: ColorRadioGroupProps) {
  const groupId = React.useId();

  return (
    <div className={cn("flex w-full flex-col", containerClassName)}>
      {label && (
        <span
          id={groupId}
          className={cn(
            "mb-2 text-sm font-medium leading-5 tracking-normal",
            error ? "text-danger" : "text-gray-700",
          )}
        >
          {label}
        </span>
      )}

      <RadioGroupPrimitive.Root
        aria-labelledby={label ? groupId : undefined}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        className={cn("grid grid-cols-7 gap-2", className)}
      >
        {CATEGORY_COLORS.map((color) => (
          <RadioGroupPrimitive.Item
            key={color.value}
            value={color.value}
            aria-label={color.label}
            title={color.label}
            className={cn(
              "group flex h-8 w-full cursor-pointer items-center justify-center rounded-lg border border-gray-300 bg-white p-1 transition-all hover:border-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-brand-base data-[state=checked]:ring-1 data-[state=checked]:ring-brand-base",
            )}
          >
            <span
              className="block h-full w-full rounded"
              style={{ backgroundColor: color.value }}
            />
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>

      {error && <p className="mt-2 text-xs leading-4 text-danger">{error}</p>}
    </div>
  );
}
