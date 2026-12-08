import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  containerClassName?: string;
}

const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  (
    {
      id,
      label,
      helperText,
      error,
      leftIcon,
      rightElement,
      showChevron = false,
      disabled,
      value,
      defaultValue,
      onFocus,
      onBlur,
      onChange,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    const [isFocused, setIsFocused] = React.useState(false);
    const [uncontrolledHasValue, setUncontrolledHasValue] = React.useState(
      Boolean(defaultValue && String(defaultValue).length > 0),
    );

    const hasValue =
      value !== undefined
        ? String(value).length > 0
        : uncontrolledHasValue;

    const hasError = Boolean(error);

    const labelColorClass = disabled
      ? "text-gray-400"
      : hasError
        ? "text-danger"
        : isFocused
          ? "text-brand-base"
          : "text-gray-700";

    const iconColorClass = disabled
      ? "text-gray-400"
      : hasError
        ? "text-danger"
        : isFocused
          ? "text-brand-base"
          : hasValue
            ? "text-gray-800"
            : "text-gray-400";

    const borderColorClass = disabled
      ? "border-gray-300 opacity-50"
      : hasError
        ? "border-danger"
        : isFocused
          ? "border-brand-base"
          : "border-gray-300";

    return (
      <div className={cn("flex w-full flex-col", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              "mb-2 text-sm font-medium leading-5 tracking-normal transition-colors",
              labelColorClass,
            )}
          >
            {label}
          </label>
        )}

        <div
          className={cn(
            "flex h-12 w-full items-center gap-3 rounded-lg border bg-white px-3 py-[14px] transition-colors",
            borderColorClass,
            disabled && "cursor-not-allowed",
          )}
        >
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

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            value={value}
            defaultValue={defaultValue}
            aria-invalid={hasError || undefined}
            onFocus={(event) => {
              setIsFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            onChange={(event) => {
              if (value === undefined) {
                setUncontrolledHasValue(event.target.value.length > 0);
              }
              onChange?.(event);
            }}
            className={cn(
              "w-full bg-transparent text-base font-normal leading-[18px] tracking-normal text-gray-800 caret-brand-base outline-none placeholder:text-gray-400 selection:bg-gray-400/30 disabled:cursor-not-allowed disabled:text-black",
              className,
            )}
            {...props}
          />

          {rightElement && (
            <span className="flex shrink-0 items-center justify-center">
              {rightElement}
            </span>
          )}

          {showChevron && !rightElement && (
            <ChevronDown
              className={cn("h-4 w-4 shrink-0 text-gray-400", iconColorClass)}
            />
          )}
        </div>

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
  },
);
FormInput.displayName = "FormInput";

export { FormInput };
