import { useMutation } from "@apollo/client/react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import { DELETE_CATEGORY_MUTATION } from "@/lib/graphql/mutations/categories";
import { CATEGORIES_QUERY } from "@/lib/graphql/queries/categories";
import type { Category } from "@/types";

interface DeleteCategoryResponse {
  deleteCategory: boolean;
}

export interface DeleteCategoryDialogProps {
  category: Category | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteCategoryDialog({
  category,
  open,
  onOpenChange,
}: DeleteCategoryDialogProps) {
  const [deleteCategory, { loading }] = useMutation<DeleteCategoryResponse>(
    DELETE_CATEGORY_MUTATION,
    {
      refetchQueries: [{ query: CATEGORIES_QUERY }, "Transactions"],
      awaitRefetchQueries: true,
    },
  );

  const handleConfirmDelete = async () => {
    if (!category) return;

    try {
      await deleteCategory({
        variables: { id: category.id },
        update(cache) {
          const normalizedId = cache.identify({
            __typename: "CategoryModel",
            id: category.id,
          });
          if (normalizedId) {
            cache.evict({ id: normalizedId });
            cache.gc();
          }
        },
      });

      toast.success(`Categoria "${category.name}" excluída com sucesso!`);
      onOpenChange(false);
    } catch (error) {
      toast.error(
        getGraphQLErrorMessage(
          error,
          "Não foi possível excluir a categoria. Tente novamente.",
        ),
      );
    }
  };

  const linkedCount = category?.transactionCount ?? 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!loading) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent>
        <DialogHeader className="space-y-3 pr-10 text-left">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-light text-danger">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <DialogTitle className="text-base font-semibold leading-6 text-gray-800">
              Excluir categoria
            </DialogTitle>
            <DialogDescription className="text-sm leading-5 text-gray-600">
              Tem certeza que deseja excluir a categoria{" "}
              <span className="font-semibold text-gray-800">
                {category?.name}
              </span>
              ? Esta ação não pode ser desfeita.
            </DialogDescription>
          </div>
        </DialogHeader>

        {linkedCount > 0 && (
          <div className="rounded-lg border border-orange-light bg-orange-light/50 px-4 py-3 text-xs leading-5 text-orange-dark">
            {linkedCount === 1
              ? "Existe 1 transação vinculada a esta categoria. Ela será mantida no seu histórico sem categoria."
              : `Existem ${linkedCount} transações vinculadas a esta categoria. Elas serão mantidas no seu histórico sem categoria.`}
          </div>
        )}

        <DialogFooter className="flex-row justify-end gap-3 sm:space-x-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={loading}
            onClick={handleConfirmDelete}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Excluindo...
              </>
            ) : (
              <>
                <Trash2 />
                Excluir
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
