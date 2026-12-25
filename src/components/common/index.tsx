import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  LogOut,
  Moon,
  PhoneCall,
  Plus,
  RotateCcw,
  ShieldCheck,
  Store,
  Sun,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { useThemeStore } from '../../store/useThemeStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import type { UserRole } from '../../types/medilink';

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <span
        className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm"
        style={{
          background: 'var(--brand)',
          color: 'var(--brand-fg)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 4px 10px -3px rgba(10,79,98,0.35)',
        }}
      >
        <Plus className="w-5 h-5" strokeWidth={3} />
      </span>
      {!compact && (
        <span className="leading-tight text-left">
          <span className="block text-[15px] font-extrabold tracking-tight">MediLink</span>
          <span className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            <LivePulseDot color="var(--ok)" />
            Emergency v3.0
          </span>
        </span>
      )}
    </span>
  );
}

export function LivePulseDot({ color = 'var(--ok)' }: { color?: string }) {
  return <span className="ml-live-dot" style={{ color }} aria-hidden="true" />;
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeStore();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="h-9 px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors hover:border-[var(--brand)]"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
      aria-label="Toggle Light or Night Emergency Mode"
      title="Toggle Clinical Daylight / 2 AM ER Night Mode"
    >
      {theme === 'night' ? (
        <>
          <Sun className="w-4 h-4 text-amber-400" />
          <span className="hidden xl:inline">Day</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4" />
          <span className="hidden xl:inline">Night</span>
        </>
      )}
    </button>
  );
}

export function ResetDemoButton() {
  const resetDemoData = useMediLinkStore((s) => s.resetDemoData);
  return (
    <button
      type="button"
      onClick={() => {
        resetDemoData();
        toast.success('Demo data restored to defaults');
      }}
      className="h-9 px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors hover:border-[var(--brand)]"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
      title="Reset persisted localStorage demo data"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      <span className="hidden xl:inline">Reset</span>
    </button>
  );
}

const ROLE_META: Record<UserRole, { label: string; route: string; Icon: typeof User }> = {
  USER: { label: 'Patient', route: '/search', Icon: User },
  HOSPITAL: { label: 'Hospital ER', route: '/hospital', Icon: Building2 },
  PHARMACY: { label: 'Pharmacy', route: '/pharmacy', Icon: Store },
  ADMIN: { label: 'Admin', route: '/admin', Icon: ShieldCheck },
};

export function RoleSwitcher() {
  const { user, switchRole, signOut } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => navigate('/login')}
        className="h-9 px-3.5 rounded-xl text-xs font-bold cursor-pointer"
        style={{ background: 'var(--brand)', color: 'var(--brand-fg)' }}
      >
        Sign In
      </button>
    );
  }

  const ActiveIcon = ROLE_META[user.role].Icon;
  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="h-9 pl-1.5 pr-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors hover:border-[var(--brand)]"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span
          className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-extrabold shrink-0"
          style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
        >
          {initials}
        </span>
        <span className="hidden sm:flex items-center gap-1 text-xs font-bold">
          <ActiveIcon className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} />
          {ROLE_META[user.role].label}
        </span>
        <ChevronDown className="w-3.5 h-3.5 opacity-60" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="absolute right-0 mt-2 w-60 rounded-2xl border p-2 z-50 shadow-xl"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
          >
            <div className="px-2.5 py-2 border-b mb-1.5" style={{ borderColor: 'var(--border-default)' }}>
              <div className="text-xs font-bold">{user.name}</div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                {user.organization}
              </div>
            </div>
            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Quick Demo Role Switch
            </div>
            {(['USER', 'HOSPITAL', 'PHARMACY', 'ADMIN'] as UserRole[]).map((role) => {
              const meta = ROLE_META[role];
              const Icon = meta.Icon;
              const active = user.role === role;
              return (
                <button
                  key={role}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    switchRole(role, meta.route);
                    setOpen(false);
                    toast.success(`Switched to ${meta.label} role`);
                    navigate(meta.route);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer"
                  style={{
                    background: active ? 'var(--brand-soft)' : 'transparent',
                    color: active ? 'var(--brand)' : 'var(--text-primary)',
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5" /> {meta.label}
                  </span>
                  {active && <span className="text-[10px] font-bold uppercase">Active</span>}
                </button>
              );
            })}
            <div className="border-t mt-1.5 pt-1.5" style={{ borderColor: 'var(--border-default)' }}>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  signOut();
                  setOpen(false);
                  toast.info('Signed out');
                  navigate('/login');
                }}
                className="w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer"
                style={{ color: 'var(--urgent)' }}
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function HelplineBar() {
  return (
    <div
      className="border-t"
      style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
          <span className="font-bold inline-flex items-center gap-1.5" style={{ color: 'var(--urgent)' }}>
            <PhoneCall className="w-3.5 h-3.5" /> 24×7 Emergency Helplines (India):
          </span>
          <a href="tel:108" className="font-mono font-extrabold hover:underline" style={{ color: 'var(--urgent)' }}>
            108 Ambulance
          </a>
          <span className="opacity-30">·</span>
          <a href="tel:102" className="font-mono font-extrabold hover:underline" style={{ color: 'var(--brand)' }}>
            102 Medical
          </a>
          <span className="opacity-30">·</span>
          <a href="tel:112" className="font-mono font-extrabold hover:underline" style={{ color: 'var(--warn)' }}>
            112 Unified
          </a>
        </div>
        <span style={{ color: 'var(--text-muted)' }}>
          MediLink Emergency v3.0 · Form 20/21 Verified Network · Demo Local State
        </span>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="ml-card rounded-2xl p-8 text-center space-y-3">
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{ background: 'var(--bg-subtle)', color: 'var(--brand)' }}
      >
        {icon}
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold">{title}</h3>
        <p className="text-xs max-w-sm mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
