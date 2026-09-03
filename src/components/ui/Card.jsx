import clsx from 'clsx';

export function Card({ className, children, ...props }) {
  return (
    <div
      className={clsx(
        'rounded-[14px] border border-white/[0.06] bg-navy-850/80 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]',
        'transition-colors duration-300',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={clsx('flex items-start justify-between gap-4 px-5 pt-5', className)}>
      <div>
        <h3 className="font-display text-[15px] font-semibold text-ink-100">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[13px] text-ink-400">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
