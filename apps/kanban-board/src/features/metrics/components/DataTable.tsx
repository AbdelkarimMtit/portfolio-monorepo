import { useMessages } from '@/shared/i18n';

interface DataTableProps {
  headings: string[];
  rows: { id: string; cells: string[] }[];
}

/** The numbers behind a chart, for everyone who prefers to read them. */
export function DataTable({ headings, rows }: DataTableProps) {
  const { metrics } = useMessages();
  return (
    <details>
      <summary className="min-h-8 w-fit cursor-pointer font-medium text-muted">
        {metrics.asTable}
      </summary>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-rule text-muted">
            {headings.map((heading) => (
              <th key={heading} className="py-1.5 pr-3 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, cells }) => (
            <tr key={id} className="border-b border-rule last:border-b-0">
              {cells.map((cell, index) => (
                <td key={headings[index]} className="py-1.5 pr-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
