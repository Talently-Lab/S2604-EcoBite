import type { ReactNode } from "react";

/** Highlighted note inside a section (demo notices, legal mandatory text). */
export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="mt-4 rounded-md bg-sage px-4 py-3 text-body-small text-ink-2">
      {title && <strong className="font-semibold text-forest">{title} </strong>}
      {children}
    </div>
  );
}

type LegalTableProps = {
  /** Read by screen readers as the table's name. */
  caption: string;
  columns: string[];
  rows: ReactNode[][];
};

export function LegalTable({ caption, columns, rows }: LegalTableProps) {
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-line-soft bg-surface">
      <table className="w-full min-w-140 text-left text-body-small">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-sage text-label text-ink-2">
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-line-soft/70 align-top">
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row" className="px-4 py-3 font-semibold text-forest">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex} className="px-4 py-3 text-ink-2">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
