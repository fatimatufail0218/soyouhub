import Icon, { type IconName } from "./Icon";

export function PageHeader({
  title, subtitle, icon,
}: { title: string; subtitle?: string; icon: IconName }) {
  return (
    <div className="flex items-center gap-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black text-red-500">
        <Icon name={icon} size={22} />
      </span>
      <div>
        <h1 className="text-2xl font-black uppercase leading-tight">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
    </div>
  );
}

export function TableCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  );
}

export const th = "px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500";
export const td = "px-5 py-4";
export const row = "border-t transition hover:bg-gray-50";
export const thead = "bg-gray-50";

export function EmptyRow({ cols, text }: { cols: number; text: string }) {
  return (
    <tr>
      <td colSpan={cols} className="px-5 py-12 text-center text-sm text-gray-400">{text}</td>
    </tr>
  );
}

const tones: Record<string, string> = {
  green: "bg-green-100 text-green-700",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
  gray: "bg-gray-200 text-gray-600",
  dark: "bg-black text-white",
};

export function Badge({ tone = "gray", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export const btnEdit = "rounded-full border px-3 py-1 text-xs font-bold hover:bg-gray-100";
export const btnDelete = "rounded-full px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50";