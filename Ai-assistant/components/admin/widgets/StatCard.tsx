interface Props {
  label: string;
  value: string | number;
  icon?: string;
}

export function StatCard({ label, value, icon }: Props) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100" data-testid="stat-card">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">{label}</span>
        {icon && <span className="text-xl">{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
