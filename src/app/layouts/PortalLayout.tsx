import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  Building2,
  Home,
  Menu,
  Search,
  ShieldCheck,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { BrandLogo, HelplineBar, ResetDemoButton, RoleSwitcher, ThemeToggle } from '../../components/common';
import { useAuthStore } from '../../store/useAuthStore';
import { useMediLinkStore } from '../../store/useMediLinkStore';

export default function PortalLayout({ portalLabel }: { portalLabel: string }) {
  const { pathname } = useLocation();
  const { user } = useAuthStore();
  const pendingApps = useMediLinkStore((s) => s.applications.filter((a) => a.status === 'PENDING').length);
  const pendingWards = useMediLinkStore((s) => s.wardRequests.filter((w) => w.status === 'PENDING').length);
  const activeOrders = useMediLinkStore((s) => s.orders.filter((o) => o.status !== 'DELIVERED').length);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Public Home', Icon: Home, badge: 0, show: true },
    { to: '/search', label: 'Find Medicine', Icon: Search, badge: 0, show: true },
    { to: '/orders', label: 'Deliveries & Holds', Icon: Truck, badge: activeOrders, show: true },
    {
      to: '/hospital',
      label: 'Hospital ER',
      Icon: Building2,
      badge: pendingWards,
      show: user?.role === 'HOSPITAL' || user?.role === 'ADMIN',
    },
    {
      to: '/pharmacy',
      label: 'Pharmacy POS',
      Icon: Store,
      badge: 0,
      show: user?.role === 'PHARMACY' || user?.role === 'ADMIN',
    },
    {
      to: '/admin',
      label: 'Admin Console',
      Icon: ShieldCheck,
      badge: pendingApps,
      show: user?.role === 'ADMIN',
    },
  ].filter((l) => l.show);

  const SidebarContent = (
    <div className="h-full flex flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
            style={{ borderColor: 'var(--border-default)' }}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Portal navigation">
          <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Workspaces
          </div>
          {navLinks.map((item) => {
            const Icon = item.Icon;
            const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors"
                style={{
                  background: active ? 'var(--brand-soft)' : 'transparent',
                  color: active ? 'var(--brand)' : 'var(--text-secondary)',
                }}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold text-white tabular-nums leading-none"
                    style={{ background: item.to === '/admin' ? 'var(--warn)' : 'var(--ok)' }}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div
        className="rounded-2xl p-3.5 border text-xs space-y-1"
        style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
      >
        <div className="font-bold">{user?.name}</div>
        <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
          {user?.organization}
        </div>
        {user?.licenseNo && (
          <div className="font-mono text-[10px]" style={{ color: 'var(--brand)' }}>
            License #{user.licenseNo}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-64 shrink-0 border-r sticky top-0 h-screen no-print"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex bg-black/45" onClick={() => setSidebarOpen(false)}>
          <aside
            className="w-64 h-full border-r shadow-2xl"
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b backdrop-blur-lg flex items-center justify-between gap-3 no-print"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer shrink-0"
              style={{ borderColor: 'var(--border-default)' }}
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="truncate">
              <div className="text-sm font-extrabold truncate">{portalLabel}</div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                {user?.organization}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ResetDemoButton />
            <RoleSwitcher />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>

        <footer className="no-print">
          <HelplineBar />
        </footer>
      </div>
    </div>
  );
}
