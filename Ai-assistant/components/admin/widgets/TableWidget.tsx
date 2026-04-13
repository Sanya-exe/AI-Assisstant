interface Props {
  label: string;
  rows: Array<Record<string, unknown>>;
}

export function TableWidget({ label, rows }: Props) {
  if (!rows || rows.length === 0) {
    return (
      <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100" data-testid="table-widget">
        <h3 className="mb-3 text-sm font-semibold text-gray-700">{label}</h3>
        <p className="text-xs text-gray-400">No data available (integration may be disabled)</p>
      </div>
    );
  }

  const columns = Object.keys(rows[0]);

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100 overflow-x-auto" data-testid="table-widget">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">{label}</h3>
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-gray-100">
            {columns.map((col) => (
              <th key={col} className="pb-2 text-left font-medium text-gray-500 capitalize pr-4">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-gray-50 last:border-0">
              {columns.map((col) => (
                <td key={col} className="py-2 text-gray-700 pr-4">
                  {String(row[col] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
