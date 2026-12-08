import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PaginationButton } from "@/components/ui/pagination-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface DataTableColumn<TData> {
  id: string;
  header: React.ReactNode;
  cell: (row: TData) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<TData> {
  columns: DataTableColumn<TData>[];
  data: TData[];
  getRowId?: (row: TData, index: number) => string;
  pageSize?: number;
  emptyMessage?: string;
  isLoading?: boolean;
  showPagination?: boolean;
  className?: string;
}

export function DataTable<TData>({
  columns,
  data,
  getRowId,
  pageSize = 10,
  emptyMessage = "Nenhum registro encontrado.",
  isLoading = false,
  showPagination = true,
  className,
}: DataTableProps<TData>) {
  const [pageIndex, setPageIndex] = React.useState(0);

  const totalRows = data.length;
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));

  React.useEffect(() => {
    if (pageIndex >= pageCount) {
      setPageIndex(Math.max(0, pageCount - 1));
    }
  }, [pageIndex, pageCount]);

  const paginatedRows = React.useMemo(() => {
    if (!showPagination) return data;
    const start = pageIndex * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, pageIndex, pageSize, showPagination]);

  const startRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const endRow = Math.min((pageIndex + 1) * pageSize, totalRows);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-gray-200 bg-white",
        className,
      )}
    >
      <Table>
        <TableHeader>
          <TableRow className="border-b border-gray-200 hover:bg-transparent">
            {columns.map((column) => (
              <TableHead
                key={column.id}
                className={cn(
                  "px-6 py-4 text-xs font-medium uppercase tracking-wider text-gray-500",
                  column.headerClassName,
                )}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-sm text-gray-500"
              >
                Carregando...
              </TableCell>
            </TableRow>
          ) : paginatedRows.length > 0 ? (
            paginatedRows.map((row, index) => (
              <TableRow
                key={getRowId ? getRowId(row, index) : String(index)}
                className="border-b border-gray-200 last:border-b-0 hover:bg-gray-100/60"
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    className={cn(
                      "px-6 py-4 text-sm text-gray-800",
                      column.cellClassName,
                    )}
                  >
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-sm text-gray-500"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      {showPagination && totalRows > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-6 py-4">
          <p className="text-sm text-gray-700">
            <span className="font-medium">{startRow}</span> a{" "}
            <span className="font-medium">{endRow}</span> |{" "}
            <span className="font-medium">{totalRows}</span>{" "}
            {totalRows === 1 ? "resultado" : "resultados"}
          </p>

          <div className="flex items-center gap-2">
            <PaginationButton
              aria-label="Página anterior"
              onClick={() => setPageIndex((prev) => Math.max(0, prev - 1))}
              disabled={pageIndex === 0}
            >
              <ChevronLeft />
            </PaginationButton>

            {Array.from({ length: pageCount }, (_, index) => (
              <PaginationButton
                key={index}
                active={index === pageIndex}
                onClick={() => setPageIndex(index)}
              >
                {index + 1}
              </PaginationButton>
            ))}

            <PaginationButton
              aria-label="Próxima página"
              onClick={() =>
                setPageIndex((prev) => Math.min(pageCount - 1, prev + 1))
              }
              disabled={pageIndex >= pageCount - 1}
            >
              <ChevronRight />
            </PaginationButton>
          </div>
        </div>
      )}
    </div>
  );
}
