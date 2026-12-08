import * as React from "react";
import { cn } from "@/lib/utils";

export interface PaginationButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

const PaginationButton = React.forwardRef<
  HTMLButtonElement,
  PaginationButtonProps
>(({ className, active = false, type = "button", ...props }, ref) => {
  return (
    <button
      ref={ref}
      type={type}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-8 min-w-8 items-center justify-center gap-2 rounded-lg p-2 text-sm font-medium leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
        active
          ? "border border-brand-base bg-brand-base text-white"
          : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-200",
        className,
      )}
      {...props}
    />
  );
});
PaginationButton.displayName = "PaginationButton";

export { PaginationButton };
