import type { ReactNode } from "react";

export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  /** Hide this column in the mobile card (e.g. it's already in the card title). */
  hideOnMobile?: boolean;
};

type DataTableProps<T> = {
  rows: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string | number;
  /** Header of each card on mobile. */
  mobileTitle: (row: T) => ReactNode;
  /** Slot: row actions (edit, delete…). */
  actions?: (row: T) => ReactNode;
  emptyMessage: string;
  /** Slot: text in the footer, e.g. "5 platillos". */
  footer?: ReactNode;
};

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  mobileTitle,
  actions,
  emptyMessage,
  footer,
}: DataTableProps<T>) {
  const alignClass = (column: Column<T>) =>
    column.align === "right" ? "text-right" : "text-left";

  return (
    <div className="overflow-hidden rounded-lg border border-line-soft bg-surface">
      {rows.length === 0 ? (
        <p className="px-4 py-12 text-center text-body-small text-ink-3">
          {emptyMessage}
        </p>
      ) : (
        <>
          {/* Desktop / tablet: scrolls inside the card if the columns don't fit. */}
          <div className="relative hidden overflow-x-auto md:block">
            <table className="w-full text-body-small">
              <thead className="border-b border-line-soft bg-sage text-ink-2">
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={`px-4 py-3 text-footer tracking-[0.04em] uppercase ${alignClass(column)}`}
                    >
                      {column.header}
                    </th>
                  ))}
                  {actions && (
                    <th scope="col" className="px-4 py-3">
                      <span className="sr-only">Acciones</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rows.map((row) => (
                  <tr
                    key={getRowId(row)}
                    className="transition-colors hover:bg-canvas"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`px-4 py-3 align-middle ${alignClass(column)}`}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {actions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <ul className="divide-y divide-line-soft md:hidden">
            {rows.map((row) => (
              <li key={getRowId(row)} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">{mobileTitle(row)}</div>
                  {actions && (
                    <div className="-mt-1 -mr-2 flex gap-1">{actions(row)}</div>
                  )}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-body-small">
                  {columns
                    .filter((column) => !column.hideOnMobile)
                    .map((column) => (
                      <div key={column.key} className="min-w-0">
                        <dt className="text-footer text-ink-3">
                          {column.header}
                        </dt>
                        <dd className="mt-0.5 break-words text-ink">
                          {column.cell(row)}
                        </dd>
                      </div>
                    ))}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
      {footer && (
        <div className="border-t border-line-soft bg-sage px-4 py-3 text-footer font-normal text-ink-3">
          {footer}
        </div>
      )}
    </div>
  );
}

/** Name cell with an avatar/icon, used as the first column of most lists. */
export function EntityCell({
  icon,
  title,
  subtitle,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-mint-pale text-body-small font-semibold text-eco-700">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-semibold text-ink">{title}</span>
        {subtitle && (
          <span className="block truncate text-footer font-normal text-ink-3">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
