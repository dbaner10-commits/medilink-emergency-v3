import { Link, Outlet, useLocation } from 'react-router-dom';
import { BrandLogo, HelplineBar, ResetDemoButton, RoleSwitcher, ThemeToggle } from '../../components/common';
import { useMediLinkStore } from '../../store/useMediLinkStore';

export default function PublicLayout() {
  const { pathname } = useLocation();
  const holds = useMediLinkStore((s) => s.holds);
  const orders = useMediLinkStore((s) => s.orders);

  const activeCount =
    holds.filter((h) => h.status === 'ACTIVE').length +
    orders.filter((o) => o.status !== 'DELIVERED').length;

  const navItems = [
    { to: '/', label: 'Home', match: pathname === '/' },
    { to: '/search', label: 'Find Medicine', match: pathname.startsWith('/search') },
    {
      to: '/orders',
      label: 'Orders',
      match: pathname.startsWith('/orders') || pathname.startsWith('/delivery'),
      badge: activeCount,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-lg no-print"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 88%, transparent)',
          borderColor: 'var(--border-default)',
        }}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="focus:outline-none focus-visible:ring-2 rounded-xl">
            <span className="hidden md:inline-flex">
              <BrandLogo />
            </span>
            <span className="inline-flex md:hidden">
              <BrandLogo compact />
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1 p-1 rounded-2xl border overflow-x-auto no-scrollbar"
            style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-all"
                style={{
                  background: item.match ? 'var(--bg-surface)' : 'transparent',
                  color: item.match ? 'var(--brand)' : 'var(--text-secondary)',
                  boxShadow: item.match ? '0 1px 3px rgba(10,45,58,0.1)' : 'none',
                }}
              >
                {item.label}
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none text-white tabular-nums"
                    style={{ background: 'var(--ok)' }}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ResetDemoButton />
            <RoleSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-6 py-5 sm:py-6">
        <Outlet />
      </main>

      <footer className="mt-8 no-print">
        <HelplineBar />
      </footer>
    </div>
  );
}
