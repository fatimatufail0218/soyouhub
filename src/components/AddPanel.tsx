export default function AddPanel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-3 text-sm font-bold [&::-webkit-details-marker]:hidden">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-base leading-none text-white transition group-open:rotate-45">
          +
        </span>
        {label}
      </summary>
      <div className="border-t p-5">{children}</div>
    </details>
  );
}