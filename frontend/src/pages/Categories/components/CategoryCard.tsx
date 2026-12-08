import { SquarePen, Trash2 } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Tag } from "@/components/ui/tag";
import {
  getCategoryColorStyle,
  getCategoryIcon,
} from "@/lib/category-icons";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

export interface CategoryCardProps {
  category: Category;
  onEdit?: (category: Category) => void;
  onDelete?: (category: Category) => void;
}

export function CategoryCard({
  category,
  onEdit,
  onDelete,
}: CategoryCardProps) {
  const IconComponent = getCategoryIcon(category.icon);
  const colorStyle = getCategoryColorStyle(category.color);
  const itemsLabel =
    category.transactionCount === 1
      ? "1 item"
      : `${category.transactionCount} itens`;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 transition-colors hover:border-gray-300">
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
            colorStyle.bgLightClass,
            colorStyle.textBaseClass,
          )}
        >
          <IconComponent className="h-4 w-4" />
        </div>

        <div className="flex items-center gap-2">
          <IconButton
            variant="danger"
            aria-label={`Excluir categoria ${category.name}`}
            title="Excluir categoria"
            onClick={() => onDelete?.(category)}
          >
            <Trash2 />
          </IconButton>

          <IconButton
            variant="outline"
            aria-label={`Editar categoria ${category.name}`}
            title="Editar categoria"
            onClick={() => onEdit?.(category)}
          >
            <SquarePen />
          </IconButton>
        </div>
      </div>

      <div className="my-5 space-y-1">
        <h2 className="truncate text-base font-semibold leading-6 text-gray-800">
          {category.name}
        </h2>
        <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-gray-600">
          {category.description?.trim() || "Sem descrição"}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <Tag color={colorStyle.tagColor} className="max-w-[65%] truncate">
          {category.name}
        </Tag>
        <span className="shrink-0 text-sm text-gray-600">{itemsLabel}</span>
      </div>
    </article>
  );
}
