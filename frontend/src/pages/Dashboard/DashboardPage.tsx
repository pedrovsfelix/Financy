import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";
import {
  AlertCircle,
  ChevronRight,
  CircleArrowDown,
  CircleArrowUp,
  Plus,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { AppLink } from "@/components/ui/app-link";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import {
  getCategoryColorStyle,
  getCategoryIcon,
} from "@/lib/category-icons";
import {
  formatCurrencyBRL,
  formatShortDateBR,
  formatSignedCurrencyBRL,
} from "@/lib/formatters";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import { CATEGORIES_QUERY } from "@/lib/graphql/queries/categories";
import { TRANSACTIONS_QUERY } from "@/lib/graphql/queries/transactions";
import { cn } from "@/lib/utils";
import { TransactionFormDialog } from "@/pages/Transactions/components/TransactionFormDialog";
import type { Category, Transaction } from "@/types";

interface TransactionsQueryResponse {
  transactions: Transaction[];
}

interface CategoriesQueryResponse {
  categories: Category[];
}

export function DashboardPage() {
  const [isCreateTransactionOpen, setIsCreateTransactionOpen] = useState(false);

  const {
    data: transactionsData,
    loading: transactionsLoading,
    error: transactionsError,
    refetch: refetchTransactions,
  } = useQuery<TransactionsQueryResponse>(TRANSACTIONS_QUERY);

  const {
    data: categoriesData,
    loading: categoriesLoading,
    error: categoriesError,
    refetch: refetchCategories,
  } = useQuery<CategoriesQueryResponse>(CATEGORIES_QUERY);

  const transactions = transactionsData?.transactions ?? [];
  const categories = categoriesData?.categories ?? [];
  const isLoading = transactionsLoading || categoriesLoading;
  const error = transactionsError ?? categoriesError;

  const summary = useMemo(() => {
    const now = new Date();
    const currentYear = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth();

    let totalBalance = 0;
    let monthIncome = 0;
    let monthExpense = 0;

    for (const tx of transactions) {
      if (tx.type === "INCOME") {
        totalBalance += tx.amount;
      } else {
        totalBalance -= tx.amount;
      }

      const txDate = new Date(tx.date);
      if (
        !Number.isNaN(txDate.getTime()) &&
        txDate.getUTCFullYear() === currentYear &&
        txDate.getUTCMonth() === currentMonth
      ) {
        if (tx.type === "INCOME") {
          monthIncome += tx.amount;
        } else {
          monthExpense += tx.amount;
        }
      }
    }

    return { totalBalance, monthIncome, monthExpense };
  }, [transactions]);

  const recentTransactions = useMemo(
    () => transactions.slice(0, 5),
    [transactions],
  );

  const topCategories = useMemo(
    () =>
      [...categories]
        .sort((a, b) => b.transactionCount - a.transactionCount)
        .slice(0, 5),
    [categories],
  );

  const handleOpenCreateTransaction = () => {
    setIsCreateTransactionOpen(true);
  };

  const handleRetry = () => {
    void refetchTransactions();
    void refetchCategories();
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-light text-danger">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-base font-semibold text-gray-800">
          Erro ao carregar o Dashboard
        </h1>
        <p className="mt-1 max-w-md text-sm text-gray-600">
          {getGraphQLErrorMessage(
            error,
            "Não foi possível carregar seus dados financeiros. Tente novamente.",
          )}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={handleRetry}
        >
          <RefreshCw />
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-gray-200 bg-white p-6"
            >
              <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
              <div className="mt-4 h-8 w-44 animate-pulse rounded bg-gray-200" />
            </div>
          ))
        ) : (
          <>
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <Wallet className="h-5 w-5 shrink-0 text-purple-base" />
                <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Saldo total
                </span>
              </div>
              <p className="mt-4 text-[28px] font-bold leading-8 text-gray-800 tabular-nums">
                {formatCurrencyBRL(summary.totalBalance)}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <CircleArrowUp className="h-5 w-5 shrink-0 text-green-base" />
                <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Receitas do mês
                </span>
              </div>
              <p className="mt-4 text-[28px] font-bold leading-8 text-gray-800 tabular-nums">
                {formatCurrencyBRL(summary.monthIncome)}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <CircleArrowDown className="h-5 w-5 shrink-0 text-red-base" />
                <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Despesas do mês
                </span>
              </div>
              <p className="mt-4 text-[28px] font-bold leading-8 text-gray-800 tabular-nums">
                {formatCurrencyBRL(summary.monthExpense)}
              </p>
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
            <h2 className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Transações recentes
            </h2>
            <AppLink to="/transactions">
              Ver todas
              <ChevronRight className="h-4 w-4" />
            </AppLink>
          </div>

          {isLoading ? (
            <div className="divide-y divide-gray-200">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200" />
                    <div className="space-y-2">
                      <div className="h-4 w-36 animate-pulse rounded bg-gray-200" />
                      <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />
                    </div>
                  </div>
                  <div className="h-6 w-24 animate-pulse rounded-full bg-gray-200" />
                  <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
                </div>
              ))}
            </div>
          ) : recentTransactions.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-gray-700">
                Nenhuma transação registrada ainda
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Adicione sua primeira receita ou despesa para acompanhar seu saldo.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {recentTransactions.map((tx) => {
                const CategoryIcon = getCategoryIcon(tx.category?.icon);
                const colorStyle = getCategoryColorStyle(tx.category?.color);
                const isIncome = tx.type === "INCOME";

                return (
                  <div
                    key={tx.id}
                    className="grid grid-cols-[1fr_auto] items-center gap-4 px-6 py-4 sm:grid-cols-[1fr_auto_auto]"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                          colorStyle.bgLightClass,
                          colorStyle.textBaseClass,
                        )}
                      >
                        <CategoryIcon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-gray-800">
                          {tx.description}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {formatShortDateBR(tx.date)}
                        </p>
                      </div>
                    </div>

                    <div className="hidden sm:flex sm:justify-center">
                      <Tag color={colorStyle.tagColor}>
                        {tx.category?.name ?? "Sem categoria"}
                      </Tag>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <span className="text-sm font-semibold text-gray-800 tabular-nums">
                        {formatSignedCurrencyBRL(tx.amount, tx.type)}
                      </span>
                      {isIncome ? (
                        <CircleArrowUp className="h-4 w-4 shrink-0 text-green-base" />
                      ) : (
                        <CircleArrowDown className="h-4 w-4 shrink-0 text-red-base" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex justify-center border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={handleOpenCreateTransaction}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-base transition-colors hover:text-brand-dark focus-visible:outline-none"
            >
              <Plus className="h-4 w-4" />
              Nova transação
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white lg:col-span-4">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
            <h2 className="text-xs font-medium uppercase tracking-wider text-gray-500">
              Categorias
            </h2>
            <AppLink to="/categories">
              Gerenciar
              <ChevronRight className="h-4 w-4" />
            </AppLink>
          </div>

          {isLoading ? (
            <div className="space-y-4 p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center justify-between gap-3">
                  <div className="h-6 w-24 animate-pulse rounded-full bg-gray-200" />
                  <div className="h-4 w-14 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
                </div>
              ))}
            </div>
          ) : topCategories.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-gray-700">
                Nenhuma categoria cadastrada
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Crie categorias para organizar seu resumo financeiro.
              </p>
            </div>
          ) : (
            <div className="space-y-5 p-6">
              {topCategories.map((category) => {
                const colorStyle = getCategoryColorStyle(category.color);
                const itemsLabel =
                  category.transactionCount === 1
                    ? "1 item"
                    : `${category.transactionCount} itens`;

                return (
                  <div
                    key={category.id}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-3"
                  >
                    <div className="min-w-0">
                      <Tag
                        color={colorStyle.tagColor}
                        className="max-w-full truncate"
                      >
                        {category.name}
                      </Tag>
                    </div>
                    <span className="text-right text-sm text-gray-500 whitespace-nowrap">
                      {itemsLabel}
                    </span>
                    <span className="min-w-[84px] text-right text-sm font-semibold text-gray-800 tabular-nums whitespace-nowrap">
                      {formatCurrencyBRL(category.totalAmount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <TransactionFormDialog
        open={isCreateTransactionOpen}
        onOpenChange={setIsCreateTransactionOpen}
      />
    </section>
  );
}
