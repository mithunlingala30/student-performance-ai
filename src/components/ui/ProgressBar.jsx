export function ProgressBar({ label, value, color = 'var(--color-beam-blue)', suffix = '%' }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[13px]">
        <span className="text-ink-300">{label}</span>
        <span className="font-mono text-ink-100">{value}{suffix}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full transition-[width] duration-700 ease-out"
          style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 60%, var(--color-beam-violet)))` }}
        />
      </div>
    </div>
  );
}
