import { useEffect, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ok' | 'urgent' | 'warn' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  style,
  type = 'button',
  ...props
}: ButtonProps) {
  const sizeCls =
    size === 'sm'
      ? 'h-9 px-3 text-xs rounded-xl'
      : size === 'lg'
      ? 'h-12 px-6 text-sm rounded-xl'
      : 'h-10 px-4 text-xs rounded-xl';

  const variantStyle: Record<NonNullable<ButtonProps['variant']>, React.CSSProperties> = {
    primary: { background: 'var(--brand)', color: 'var(--brand-fg)', boxShadow: '0 4px 12px -4px rgba(10,79,98,0.34)' },
    outline: { background: 'var(--bg-surface)', color: 'var(--brand)', border: '1px solid var(--border-default)' },
    ok: { background: 'var(--ok)', color: '#FFFFFF' },
    urgent: { background: 'var(--urgent)', color: '#FFFFFF' },
    warn: { background: 'var(--warn)', color: '#FFFFFF' },
    ghost: { background: 'transparent', color: 'var(--text-secondary)' },
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 font-bold whitespace-nowrap cursor-pointer transition-all hover:opacity-92 active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed ${sizeCls} ${className}`}
      style={{ ...variantStyle[variant], ...style }}
      {...props}
    />
  );
}

export type BadgeTone = 'brand' | 'ok' | 'urgent' | 'warn' | 'neutral';

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  const styles: Record<BadgeTone, React.CSSProperties> = {
    brand: { background: 'var(--brand-soft)', color: 'var(--brand)', border: '1px solid color-mix(in srgb, var(--brand) 24%, transparent)' },
    ok: { background: 'var(--ok-bg)', color: 'var(--ok)', border: '1px solid var(--ok-border)' },
    urgent: { background: 'var(--urgent-bg)', color: 'var(--urgent)', border: '1px solid var(--urgent-border)' },
    warn: { background: 'var(--warn-bg)', color: 'var(--warn)', border: '1px solid var(--warn-border)' },
    neutral: { background: 'var(--bg-subtle)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' },
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${className}`}
      style={styles[tone]}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className = '',
  interactive = false,
  style,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  style?: React.CSSProperties;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`${interactive ? 'ml-card-hover' : 'ml-card'} rounded-2xl ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`ml-skeleton rounded-xl ${className}`} aria-hidden="true" />;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`ml-card print-only-card rounded-3xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="no-print flex items-start justify-between gap-3 px-6 py-4 border-b"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div>
            <h2 className="text-lg font-extrabold">{title}</h2>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer"
            style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full flex flex-col border-l shadow-2xl"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-start justify-between gap-3 px-5 py-4 border-b shrink-0"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div>
            <h2 className="text-base font-extrabold">{title}</h2>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer"
            style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}
