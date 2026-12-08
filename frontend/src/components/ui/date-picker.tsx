import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { FormInput } from "@/components/ui/form-input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function formatDatePtBr(date: Date | undefined): string {
  if (!date || Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function parseInputDate(raw: string): Date | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const brMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (brMatch) {
    const day = Number(brMatch[1]);
    const month = Number(brMatch[2]) - 1;
    const year = Number(brMatch[3]);
    const candidate = new Date(year, month, day);
    if (
      candidate.getFullYear() === year &&
      candidate.getMonth() === month &&
      candidate.getDate() === day
    ) {
      return candidate;
    }
    return undefined;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export interface DatePickerInputProps {
  id?: string;
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date | undefined) => void;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
}

export function DatePickerInput({
  id,
  label = "Data",
  placeholder = "DD/MM/AAAA",
  helperText,
  error,
  value,
  defaultValue,
  onChange,
  disabled = false,
  className,
  containerClassName,
}: DatePickerInputProps) {
  const isControlled = value !== undefined;
  const [internalDate, setInternalDate] = React.useState<Date | undefined>(
    defaultValue,
  );
  const selectedDate = isControlled ? value : internalDate;

  const [open, setOpen] = React.useState(false);
  const [month, setMonth] = React.useState<Date | undefined>(selectedDate);
  const [inputValue, setInputValue] = React.useState(
    formatDatePtBr(selectedDate),
  );

  React.useEffect(() => {
    if (isControlled) {
      setInputValue(formatDatePtBr(value));
      if (value) {
        setMonth(value);
      }
    }
  }, [isControlled, value]);

  const updateDate = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setInternalDate(nextDate);
    }
    onChange?.(nextDate);
  };

  return (
    <FormInput
      id={id}
      label={label}
      placeholder={placeholder}
      helperText={helperText}
      error={error}
      disabled={disabled}
      value={inputValue}
      className={className}
      containerClassName={containerClassName}
      onChange={(event) => {
        const nextText = event.target.value;
        setInputValue(nextText);
        if (!nextText.trim()) {
          updateDate(undefined);
          return;
        }
        const parsed = parseInputDate(nextText);
        if (parsed) {
          setMonth(parsed);
          updateDate(parsed);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" && !disabled) {
          event.preventDefault();
          setOpen(true);
        }
      }}
      rightElement={
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              disabled={disabled}
              aria-label="Selecionar data"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30 disabled:pointer-events-none disabled:opacity-50"
            >
              <CalendarIcon className="h-4 w-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto overflow-hidden border-gray-200 bg-white p-0 shadow-md"
            align="end"
            alignOffset={-8}
            sideOffset={10}
          >
            <Calendar
              mode="single"
              selected={selectedDate}
              month={month}
              onMonthChange={setMonth}
              onSelect={(nextDate) => {
                updateDate(nextDate);
                setInputValue(formatDatePtBr(nextDate));
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      }
    />
  );
}
