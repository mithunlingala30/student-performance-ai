export function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-white/10 px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.04]">
          <Icon size={22} className="text-ink-400" />
        </div>
      )}
      <h4 className="font-display text-[15px] font-semibold text-ink-100">{title}</h4>
      {body && <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-ink-400">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
