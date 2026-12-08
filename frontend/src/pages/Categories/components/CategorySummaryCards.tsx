import { ArrowUpDown, Tag as TagIcon } from "lucide-react";
import {
  getCategoryColorStyle,
  getCategoryIcon,
} from "@/lib/category-icons";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

export interface CategorySummaryCardsProps {
  categories: Category[];
  isLoading?: boolean;
}

export function CategorySummaryCards({
  categories,
  isLoading = false,
}: CategorySummaryCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-6"
          >
            <div className="h-6 w-6 animate-pulse rounded bg-gray-200" />
            <div className="flex-1 space-y-2">
              <div className="h-8 w-20 animate-pulse rounded bg-gray-200" />
              <div className="h-3.5 w-36 animate-pulse rounded bg-gray-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const totalCategories = categories.length;
  const totalTransactions = categories.reduce(
    (sum, category) => sum + (category.transactionCount ?? 0),
    0,
  );

  const mostUsedCategory = categories.reduce<Category | null>((best, current) => {
    if (current.transactionCount <= 0) return best;
    if (!best || current.transactionCount > best.transactionCount) {
      return current;
    }
    return best;
  }, null);

  const MostUsedIcon = mostUsedCategory
    ? getCategoryIcon(mostUsedCategory.icon)
    : TagIcon;
  const mostUsedColor = mostUsedCategory
    ? getCategoryColorStyle(mostUsedCategory.color)
    : null;

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
      <div className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-6">
        <TagIcon className="mt-1 h-6 w-6 shrink-0 text-gray-700" />
        <div className="min-w-0">
          <p className="text-[28px] font-bold leading-8 text-gray-800">
            {totalCategories}
          </p>
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-gray-500">
            Total de categorias
          </p>
        </div>
      </div>

      <div className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-6">
        <ArrowUpDown className="mt-1 h-6 w-6 shrink-0 text-purple-base" />
        <div className="min-w-0">
          <p className="text-[28px] font-bold leading-8 text-gray-800">
            {totalTransactions}
          </p>
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-gray-500">
            Total de transações
          </p>
        </div>
      </div>

      <div className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-6">
        <MostUsedIcon
          className={cn(
            "mt-1 h-6 w-6 shrink-0",
            mostUsedColor ? mostUsedColor.textBaseClass : "text-gray-400",
          )}
        />
        <div className="min-w-0">
          <p
            className="truncate text-[28px] font-bold leading-8 text-gray-800"
            title={mostUsedCategory?.name ?? "Nenhuma"}
          >
            {mostUsedCategory ? mostUsedCategory.name : "—"}
          </p>
          <p className="mt-2 text-xs font-medium uppercase tracking-wider text-gray-500">
            Categoria mais utilizada
          </p>
        </div>
      </div>
    </div>
  );
}
