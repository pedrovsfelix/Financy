import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { AlertCircle, FolderOpen, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import { CATEGORIES_QUERY } from "@/lib/graphql/queries/categories";
import type { Category } from "@/types";
import { CategoryCard } from "./components/CategoryCard";
import { CategoryFormDialog } from "./components/CategoryFormDialog";
import { CategorySummaryCards } from "./components/CategorySummaryCards";
import { DeleteCategoryDialog } from "./components/DeleteCategoryDialog";

interface CategoriesQueryResponse {
  categories: Category[];
}

export function CategoriesPage() {
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );

  const { data, loading, error, refetch } =
    useQuery<CategoriesQueryResponse>(CATEGORIES_QUERY);

  const categories = data?.categories ?? [];

  const handleOpenCreateModal = () => {
    setEditingCategory(null);
    setIsFormDialogOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setIsFormDialogOpen(true);
  };

  const handleFormDialogOpenChange = (open: boolean) => {
    setIsFormDialogOpen(open);
    if (!open) {
      setEditingCategory(null);
    }
  };

  const handleDeleteCategory = (category: Category) => {
    setDeletingCategory(category);
  };

  const handleDeleteDialogOpenChange = (open: boolean) => {
    if (!open) {
      setDeletingCategory(null);
    }
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold leading-8 text-gray-800">
            Categorias
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Organize suas transações por categorias
          </p>
        </div>

        <Button
          type="button"
          variant="solid"
          size="sm"
          onClick={handleOpenCreateModal}
        >
          <Plus />
          Nova categoria
        </Button>
      </div>

      <CategorySummaryCards categories={categories} isLoading={loading} />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="flex h-[212px] flex-col justify-between rounded-xl border border-gray-200 bg-white p-6"
            >
              <div className="flex items-start justify-between">
                <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200" />
                <div className="flex gap-2">
                  <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-200" />
                  <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-200" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-5 w-28 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
              </div>
              <div className="flex items-center justify-between">
                <div className="h-7 w-24 animate-pulse rounded-full bg-gray-200" />
                <div className="h-4 w-14 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-light text-danger">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-gray-800">
            Erro ao carregar categorias
          </h2>
          <p className="mt-1 max-w-md text-sm text-gray-600">
            {getGraphQLErrorMessage(
              error,
              "Não foi possível carregar suas categorias. Tente novamente.",
            )}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-5"
            onClick={() => void refetch()}
          >
            <RefreshCw />
            Tentar novamente
          </Button>
        </div>
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-200 text-gray-600">
            <FolderOpen className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-gray-800">
            Nenhuma categoria cadastrada
          </h2>
          <p className="mt-1 max-w-md text-sm text-gray-600">
            Crie categorias personalizadas para organizar e acompanhar suas
            receitas e despesas com facilidade.
          </p>
          <Button
            type="button"
            variant="solid"
            size="sm"
            className="mt-5"
            onClick={handleOpenCreateModal}
          >
            <Plus />
            Nova categoria
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />
          ))}
        </div>
      )}

      <CategoryFormDialog
        open={isFormDialogOpen}
        onOpenChange={handleFormDialogOpenChange}
        category={editingCategory}
      />

      <DeleteCategoryDialog
        category={deletingCategory}
        open={Boolean(deletingCategory)}
        onOpenChange={handleDeleteDialogOpenChange}
      />
    </section>
  );
}
