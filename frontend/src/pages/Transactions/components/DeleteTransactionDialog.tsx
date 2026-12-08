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
import {
  formatShortDateBR,
  formatSignedCurrencyBRL,
} from "@/lib/formatters";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import { DELETE_TRANSACTION_MUTATION } from "@/lib/graphql/mutations/transactions";
import { CATEGORIES_QUERY } from "@/lib/graphql/queries/categories";
import type { Transaction } from "@/types";

interface DeleteTransactionResponse {
  deleteTransaction: boolean;
}

export interface DeleteTransactionDialogProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteTransactionDialog({
  transaction,
  open,
  onOpenChange,
}: DeleteTransactionDialogProps) {
  const [deleteTransaction, { loading }] =
    useMutation<DeleteTransactionResponse>(DELETE_TRANSACTION_MUTATION, {
      refetchQueries: ["Transactions", { query: CATEGORIES_QUERY }],
      awaitRefetchQueries: true,
    });

  const handleConfirmDelete = async () => {
    if (!transaction) return;

    try {
      await deleteTransaction({
        variables: { id: transaction.id },
        update(cache) {
          const normalizedId = cache.identify({
            __typename: "TransactionModel",
            id: transaction.id,
          });
          if (normalizedId) {
            cache.evict({ id: normalizedId });
            cache.gc();
          }
        },
      });

      toast.success(`Transação "${transaction.description}" excluída com sucesso!`);
      onOpenChange(false);
    } catch (error) {
      toast.error(
        getGraphQLErrorMessage(
          error,
          "Não foi possível excluir a transação. Tente novamente.",
        ),
      );
    }
  };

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
              Excluir transação
            </DialogTitle>
            <DialogDescription className="text-sm leading-5 text-gray-600">
              Tem certeza que deseja excluir a transação{" "}
              <span className="font-semibold text-gray-800">
                {transaction?.description}
              </span>
              ? Esta ação não pode ser desfeita.
            </DialogDescription>
          </div>
        </DialogHeader>

        {transaction && (
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-100 px-4 py-3 text-sm">
            <span className="text-gray-600">
              Data: <strong className="font-medium text-gray-800">{formatShortDateBR(transaction.date)}</strong>
            </span>
            <span className="font-semibold text-gray-800 tabular-nums">
              {formatSignedCurrencyBRL(transaction.amount, transaction.type)}
            </span>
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
