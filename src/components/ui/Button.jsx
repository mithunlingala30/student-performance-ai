import clsx from 'clsx';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-beam-blue to-beam-violet text-white shadow-[0_0_0_1px_rgba(255,255,255,0.08)_inset] hover:brightness-110',
  secondary: 'bg-white/[0.06] text-ink-100 border border-white/10 hover:bg-white/[0.1]',
  ghost: 'text-ink-300 hover:text-ink-100 hover:bg-white/[0.05]',
  danger: 'bg-signal-red/10 text-signal-red border border-signal-red/25 hover:bg-signal-red/15',
};

const SIZES = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-[14px]',
  lg: 'h-12 px-6 text-[15px]',
};

export function Button({ variant = 'primary', size = 'md', className, children, icon: Icon, ...props }) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-[10px] font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  );
}
