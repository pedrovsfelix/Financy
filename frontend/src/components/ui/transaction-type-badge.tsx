import { CircleArrowDown, CircleArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TransactionType } from "@/types";

export interface TransactionTypeBadgeProps {
  type: TransactionType;
  label?: string;
  className?: string;
}

export function TransactionTypeBadge({
  type,
  label,
  className,
}: TransactionTypeBadgeProps) {
  const isIncome = type === "INCOME";

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-2 font-sans text-sm font-medium leading-5",
        className,
      )}
    >
      {isIncome ? (
        <CircleArrowUp className="h-4 w-4 shrink-0 text-green-base" />
      ) : (
        <CircleArrowDown className="h-4 w-4 shrink-0 text-red-base" />
      )}
      <span
        className={cn(
          "text-right font-medium leading-5",
          isIncome ? "text-green-dark" : "text-red-dark",
        )}
      >
        {label ?? (isIncome ? "Entrada" : "Saída")}
      </span>
    </span>
  );
}
