import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import {
  AlertCircle,
  Plus,
  RefreshCw,
  Search,
  SquarePen,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/ui/data-table";
import { FormInput } from "@/components/ui/form-input";
import { FormSelect } from "@/components/ui/form-select";
import { IconButton } from "@/components/ui/icon-button";
import { Tag } from "@/components/ui/tag";
import { TransactionTypeBadge } from "@/components/ui/transaction-type-badge";
import {
  getCategoryColorStyle,
  getCategoryIcon,
} from "@/lib/category-icons";
import {
  buildRecentPeriodOptions,
  formatShortDateBR,
  formatSignedCurrencyBRL,
  getMonthDateRange,
} from "@/lib/formatters";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import { CATEGORIES_QUERY } from "@/lib/graphql/queries/categories";
import { TRANSACTIONS_QUERY } from "@/lib/graphql/queries/transactions";
import { cn } from "@/lib/utils";
import type { Category, Transaction, TransactionType } from "@/types";
import { DeleteTransactionDialog } from "./components/DeleteTransactionDialog";
import { TransactionFormDialog } from "./components/TransactionFormDialog";

interface TransactionsQueryResponse {
  transactions: Transaction[];
}

interface CategoriesQueryResponse {
  categories: Category[];
}

interface TransactionFilterVariables {
  filters?: {
    search?: string;
    type?: TransactionType;
    categoryId?: string;
    startDate?: string;
    endDate?: string;
  };
}

const TYPE_OPTIONS = [
  { value: "ALL", label: "Todos" },
  { value: "INCOME", label: "Entrada" },
  { value: "EXPENSE", label: "Saída" },
];

export function TransactionsPage() {
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [deletingTransaction, setDeletingTransaction] =
    useState<Transaction | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [periodFilter, setPeriodFilter] = useState("ALL");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const queryVariables = useMemo<TransactionFilterVariables>(() => {
    const filters: NonNullable<TransactionFilterVariables["filters"]> = {};

    if (debouncedSearch) {
      filters.search = debouncedSearch;
    }
    if (typeFilter === "INCOME" || typeFilter === "EXPENSE") {
      filters.type = typeFilter;
    }
    if (categoryFilter !== "ALL") {
      filters.categoryId = categoryFilter;
    }
    if (periodFilter !== "ALL") {
      const range = getMonthDateRange(periodFilter);
      filters.startDate = range.startDate;
      filters.endDate = range.endDate;
    }

    return Object.keys(filters).length > 0 ? { filters } : {};
  }, [debouncedSearch, typeFilter, categoryFilter, periodFilter]);

  const { data, loading, error, refetch } = useQuery<
    TransactionsQueryResponse,
    TransactionFilterVariables
  >(TRANSACTIONS_QUERY, {
    variables: queryVariables,
  });

  const { data: categoriesData } =
    useQuery<CategoriesQueryResponse>(CATEGORIES_QUERY);

  const transactions = data?.transactions ?? [];
  const categories = categoriesData?.categories ?? [];

  const categoryOptions = useMemo(
    () => [
      { value: "ALL", label: "Todas" },
      ...categories.map((category) => ({
        value: category.id,
        label: category.name,
      })),
    ],
    [categories],
  );

  const periodOptions = useMemo(
    () => buildRecentPeriodOptions(transactions.map((tx) => tx.date)),
    [transactions],
  );

  const hasActiveFilters =
    Boolean(debouncedSearch) ||
    typeFilter !== "ALL" ||
    categoryFilter !== "ALL" ||
    periodFilter !== "ALL";

  const handleClearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setTypeFilter("ALL");
    setCategoryFilter("ALL");
    setPeriodFilter("ALL");
  };

  const handleOpenCreateTransaction = () => {
    setEditingTransaction(null);
    setIsFormDialogOpen(true);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormDialogOpen(true);
  };

  const handleFormDialogOpenChange = (open: boolean) => {
    setIsFormDialogOpen(open);
    if (!open) {
      setEditingTransaction(null);
    }
  };

  const handleDeleteTransaction = (transaction: Transaction) => {
    setDeletingTransaction(transaction);
  };

  const handleDeleteDialogOpenChange = (open: boolean) => {
    if (!open) {
      setDeletingTransaction(null);
    }
  };

  const columns = useMemo<DataTableColumn<Transaction>[]>(
    () => [
      {
        id: "description",
        header: "Descrição",
        cell: (tx) => {
          const CategoryIcon = getCategoryIcon(tx.category?.icon);
          const colorStyle = getCategoryColorStyle(tx.category?.color);

          return (
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                  colorStyle.bgLightClass,
                  colorStyle.textBaseClass,
                )}
              >
                <CategoryIcon className="h-4 w-4" />
              </div>
              <span className="font-medium text-gray-800">
                {tx.description}
              </span>
            </div>
          );
        },
      },
      {
        id: "date",
        header: "Data",
        headerClassName: "text-center",
        cellClassName: "text-center text-gray-600 whitespace-nowrap",
        cell: (tx) => formatShortDateBR(tx.date),
      },
      {
        id: "category",
        header: "Categoria",
        headerClassName: "text-center",
        cellClassName: "text-center",
        cell: (tx) => {
          const colorStyle = getCategoryColorStyle(tx.category?.color);
          return (
            <Tag color={colorStyle.tagColor}>
              {tx.category?.name ?? "Sem categoria"}
            </Tag>
          );
        },
      },
      {
        id: "type",
        header: "Tipo",
        headerClassName: "text-center",
        cellClassName: "text-center",
        cell: (tx) => <TransactionTypeBadge type={tx.type} />,
      },
      {
        id: "amount",
        header: "Valor",
        headerClassName: "text-right",
        cellClassName:
          "text-right font-semibold text-gray-800 tabular-nums whitespace-nowrap",
        cell: (tx) => formatSignedCurrencyBRL(tx.amount, tx.type),
      },
      {
        id: "actions",
        header: "Ações",
        headerClassName: "text-right",
        cellClassName: "text-right",
        cell: (tx) => (
          <div className="inline-flex items-center justify-end gap-2">
            <IconButton
              variant="danger"
              aria-label={`Excluir transação ${tx.description}`}
              title="Excluir transação"
              onClick={() => handleDeleteTransaction(tx)}
            >
              <Trash2 />
            </IconButton>
            <IconButton
              variant="outline"
              aria-label={`Editar transação ${tx.description}`}
              title="Editar transação"
              onClick={() => handleEditTransaction(tx)}
            >
              <SquarePen />
            </IconButton>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold leading-8 text-gray-800">
            Transações
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Gerencie todas as suas transações financeiras
          </p>
        </div>

        <Button
          type="button"
          variant="solid"
          size="sm"
          onClick={handleOpenCreateTransaction}
        >
          <Plus />
          Nova transação
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormInput
            label="Buscar"
            placeholder="Buscar por descrição"
            leftIcon={<Search />}
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />

          <FormSelect
            label="Tipo"
            value={typeFilter}
            onValueChange={setTypeFilter}
            options={TYPE_OPTIONS}
          />

          <FormSelect
            label="Categoria"
            value={categoryFilter}
            onValueChange={setCategoryFilter}
            options={categoryOptions}
          />

          <FormSelect
            label="Período"
            value={periodFilter}
            onValueChange={setPeriodFilter}
            options={periodOptions}
          />
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleClearFilters}
              className="text-xs font-medium text-brand-base transition-colors hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>

      {error ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-light text-danger">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-gray-800">
            Erro ao carregar transações
          </h2>
          <p className="mt-1 max-w-md text-sm text-gray-600">
            {getGraphQLErrorMessage(
              error,
              "Não foi possível carregar suas transações. Tente novamente.",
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
      ) : (
        <DataTable
          columns={columns}
          data={transactions}
          getRowId={(tx) => tx.id}
          pageSize={10}
          isLoading={loading}
          emptyMessage={
            hasActiveFilters
              ? "Nenhuma transação encontrada para os filtros selecionados."
              : "Nenhuma transação cadastrada ainda."
          }
        />
      )}

      <TransactionFormDialog
        open={isFormDialogOpen}
        onOpenChange={handleFormDialogOpenChange}
        transaction={editingTransaction}
      />

      <DeleteTransactionDialog
        transaction={deletingTransaction}
        open={Boolean(deletingTransaction)}
        onOpenChange={handleDeleteDialogOpenChange}
      />
    </section>
  );
}
