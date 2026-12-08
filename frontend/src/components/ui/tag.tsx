import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const tagVariants = cva(
  "inline-flex items-center justify-center rounded-full px-3 py-1 text-sm font-medium leading-5 whitespace-nowrap",
  {
    variants: {
      color: {
        gray: "bg-gray-200 text-gray-700",
        blue: "bg-blue-light text-blue-dark",
        purple: "bg-purple-light text-purple-dark",
        pink: "bg-pink-light text-pink-dark",
        red: "bg-red-light text-red-dark",
        orange: "bg-orange-light text-orange-dark",
        yellow: "bg-yellow-light text-yellow-dark",
        green: "bg-green-light text-green-dark",
      },
    },
    defaultVariants: {
      color: "gray",
    },
  },
);

export type TagColor = NonNullable<VariantProps<typeof tagVariants>["color"]>;

export const CATEGORY_COLOR_HEX_MAP: Record<string, TagColor> = {
  "#16A34A": "green",
  "#2563EB": "blue",
  "#9333EA": "purple",
  "#DB2777": "pink",
  "#DC2626": "red",
  "#EA580C": "orange",
  "#CA8A04": "yellow",
};

export function getTagColorFromHex(hex?: string | null): TagColor {
  if (!hex) return "gray";
  return CATEGORY_COLOR_HEX_MAP[hex.trim().toUpperCase()] ?? "gray";
}

export interface TagProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "color">,
    VariantProps<typeof tagVariants> {}

export function Tag({ className, color, ...props }: TagProps) {
  return <span className={cn(tagVariants({ color, className }))} {...props} />;
}

export { tagVariants };
