import Icon, { type IconName } from "./Icon";

const tones = {
  red: "bg-red-50 text-red-600",
  green: "bg-green-50 text-green-600",
  amber: "bg-amber-50 text-amber-600",
  blue: "bg-blue-50 text-blue-600",
  dark: "bg-gray-900 text-white",
};

export default function StatCard({
  label, value, hint, icon, tone = "dark",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: IconName;
  tone?: keyof typeof tones;
}) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
        {icon && (
          <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
            <Icon name={icon} size={18} />
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-black">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}