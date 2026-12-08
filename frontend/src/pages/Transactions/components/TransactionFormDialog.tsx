import { useEffect, useMemo } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleArrowDown, CircleArrowUp, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormInput } from "@/components/ui/form-input";
import { FormSelect } from "@/components/ui/form-select";
import {
  maskCurrencyInputBRL,
  parseMaskedBRLToNumber,
} from "@/lib/formatters";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import { CREATE_TRANSACTION_MUTATION } from "@/lib/graphql/mutations/transactions";
import { CATEGORIES_QUERY } from "@/lib/graphql/queries/categories";
import { cn } from "@/lib/utils";
import type { Category, Transaction } from "@/types";

const NO_CATEGORY_VALUE = "__NONE__";

const transactionSchema = z.object({
  type: z.enum(["EXPENSE", "INCOME"]),
  description: z
    .string()
    .trim()
    .min(1, "Informe a descrição da transação.")
    .max(120, "A descrição deve ter no máximo 120 caracteres."),
  date: z.date({
    message: "Selecione uma data válida.",
  }),
  amountMasked: z
    .string()
    .min(1, "Informe o valor da transação.")
    .refine(
      (value) => parseMaskedBRLToNumber(value) > 0,
      "O valor deve ser maior que zero.",
    ),
  categoryId: z.string().optional(),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

interface CategoriesQueryResponse {
  categories: Category[];
}

interface CreateTransactionResponse {
  createTransaction: Transaction;
}

export interface TransactionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransactionFormDialog({
  open,
  onOpenChange,
}: TransactionFormDialogProps) {
  const { data: categoriesData, loading: loadingCategories } =
    useQuery<CategoriesQueryResponse>(CATEGORIES_QUERY, {
      skip: !open,
    });

  const [createTransaction] = useMutation<CreateTransactionResponse>(
    CREATE_TRANSACTION_MUTATION,
    {
      refetchQueries: ["Transactions", { query: CATEGORIES_QUERY }],
      awaitRefetchQueries: true,
    },
  );

  const categories = categoriesData?.categories ?? [];

  const categoryOptions = useMemo(
    () => [
      { value: NO_CATEGORY_VALUE, label: "Sem categoria" },
      ...categories.map((category) => ({
        value: category.id,
        label: category.name,
      })),
    ],
    [categories],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "EXPENSE",
      description: "",
      date: new Date(),
      amountMasked: "",
      categoryId: "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        type: "EXPENSE",
        description: "",
        date: new Date(),
        amountMasked: "",
        categoryId: "",
      });
    }
  }, [open, reset]);

  const onSubmit = async (values: TransactionFormValues) => {
    const amount = parseMaskedBRLToNumber(values.amountMasked);
    const categoryId =
      values.categoryId && values.categoryId !== NO_CATEGORY_VALUE
        ? values.categoryId
        : null;

    const normalizedDate = new Date(
      Date.UTC(
        values.date.getFullYear(),
        values.date.getMonth(),
        values.date.getDate(),
        12,
        0,
        0,
      ),
    );

    try {
      await createTransaction({
        variables: {
          data: {
            description: values.description,
            amount,
            type: values.type,
            date: normalizedDate.toISOString(),
            categoryId,
          },
        },
      });

      toast.success("Transação criada com sucesso!");
      onOpenChange(false);
    } catch (error) {
      toast.error(
        getGraphQLErrorMessage(
          error,
          "Não foi possível criar a transação. Tente novamente.",
        ),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="space-y-1 pr-10 text-left">
          <DialogTitle className="text-base font-semibold leading-6 text-gray-800">
            Nova transação
          </DialogTitle>
          <DialogDescription className="text-sm leading-5 text-gray-600">
            Registre sua despesa ou receita
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <div
                role="radiogroup"
                aria-label="Tipo da transação"
                className="grid grid-cols-2 gap-2 rounded-xl border border-gray-200 p-2"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={field.value === "EXPENSE"}
                  disabled={isSubmitting}
                  onClick={() => field.onChange("EXPENSE")}
                  className={cn(
                    "flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30 disabled:pointer-events-none disabled:opacity-50",
                    field.value === "EXPENSE"
                      ? "border-red-base bg-gray-100 text-gray-800"
                      : "border-transparent bg-transparent text-gray-500 hover:text-gray-700",
                  )}
                >
                  <CircleArrowDown
                    className={cn(
                      "h-4 w-4",
                      field.value === "EXPENSE"
                        ? "text-red-base"
                        : "text-gray-400",
                    )}
                  />
                  Despesa
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={field.value === "INCOME"}
                  disabled={isSubmitting}
                  onClick={() => field.onChange("INCOME")}
                  className={cn(
                    "flex h-11 items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30 disabled:pointer-events-none disabled:opacity-50",
                    field.value === "INCOME"
                      ? "border-green-base bg-gray-100 text-gray-800"
                      : "border-transparent bg-transparent text-gray-500 hover:text-gray-700",
                  )}
                >
                  <CircleArrowUp
                    className={cn(
                      "h-4 w-4",
                      field.value === "INCOME"
                        ? "text-green-base"
                        : "text-gray-400",
                    )}
                  />
                  Receita
                </button>
              </div>
            )}
          />

          <FormInput
            label="Descrição"
            placeholder="Ex. Almoço no restaurante"
            error={errors.description?.message}
            disabled={isSubmitting}
            {...register("description")}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <DatePickerInput
                  label="Data"
                  placeholder="Selecione"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.date?.message}
                  disabled={isSubmitting}
                />
              )}
            />

            <Controller
              name="amountMasked"
              control={control}
              render={({ field }) => (
                <FormInput
                  label="Valor"
                  placeholder="0,00"
                  inputMode="numeric"
                  leftIcon={
                    <span className="text-sm font-medium text-gray-700">R$</span>
                  }
                  value={field.value}
                  onChange={(event) => {
                    field.onChange(maskCurrencyInputBRL(event.target.value));
                  }}
                  onBlur={field.onBlur}
                  error={errors.amountMasked?.message}
                  disabled={isSubmitting}
                />
              )}
            />
          </div>

          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <FormSelect
                label="Categoria"
                placeholder={
                  loadingCategories ? "Carregando categorias..." : "Selecione"
                }
                value={field.value || undefined}
                onValueChange={field.onChange}
                options={categoryOptions}
                error={errors.categoryId?.message}
                disabled={isSubmitting || loadingCategories}
              />
            )}
          />

          <Button
            type="submit"
            variant="solid"
            className="mt-2 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              "Salvar"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
