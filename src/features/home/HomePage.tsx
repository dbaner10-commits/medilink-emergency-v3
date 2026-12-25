import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  Clock,
  PhoneCall,
  Pill,
  ReceiptText,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  ThermometerSnowflake,
  Truck,
  User,
} from 'lucide-react';
import { DELIVERY_STAGES, HOSPITAL_ANCHORS } from '../../data/seedData';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Badge, Button, Card } from '../../components/ui';
import { LivePulseDot } from '../../components/common';
import type { UserRole } from '../../types/medilink';

const QUICK_CHIPS = ['Meronem 1g', 'Augmentin 625 Duo', 'Adrenor 1mg IV', 'Dolo 650'];

export default function HomePage() {
  const navigate = useNavigate();
  const { medicines, stores, orders } = useMediLinkStore();
  const { switchRole } = useAuthStore();
  const [query, setQuery] = useState('');
  const [showSuggest, setShowSuggest] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return medicines.slice(0, 5);
    return medicines
      .filter((m) => m.brand.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q))
      .slice(0, 6);
  }, [query, medicines]);

  const activeDeliveries = orders.filter((o) => o.status !== 'DELIVERED');
  const featured = activeDeliveries[0];
  const progressPct = featured
    ? Math.round((DELIVERY_STAGES.find((s) => s.key === featured.status)?.progress ?? 0.5) * 100)
    : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const target = query.trim() || 'Meropenem 1g Injection';
    setShowSuggest(false);
    navigate(`/search?q=${encodeURIComponent(target)}`);
  };

  const openPortal = (role: UserRole, path: string) => {
    switchRole(role);
    navigate(path);
  };

  const portals: {
    role: UserRole;
    title: string;
    desc: string;
    path: string;
    Icon: typeof User;
    color: string;
    bg: string;
  }[] = [
    {
      role: 'USER',
      title: 'Patient / User',
      desc: 'Search verified stock, view AI salt matches, lock 15-min holds, and track delivery.',
      path: '/search',
      Icon: User,
      color: 'var(--brand)',
      bg: 'var(--brand-soft)',
    },
    {
      role: 'HOSPITAL',
      title: 'Hospital / Clinic ER',
      desc: 'Submit STAT ward requisitions, monitor hospital credit ledger, and track riders.',
      path: '/hospital',
      Icon: Building2,
      color: 'var(--ok)',
      bg: 'var(--ok-bg)',
    },
    {
      role: 'PHARMACY',
      title: 'Pharmacy Owner',
      desc: 'Generate POS paybills synced to stock, pack cold-chain orders, and dispatch riders.',
      path: '/pharmacy',
      Icon: Store,
      color: 'var(--warn)',
      bg: 'var(--warn-bg)',
    },
    {
      role: 'ADMIN',
      title: 'System Admin',
      desc: 'Audit Form 20/21 drug licenses, manage salt catalog CRUD, and review analytics.',
      path: '/admin',
      Icon: ShieldCheck,
      color: 'var(--urgent)',
      bg: 'var(--urgent-bg)',
    },
  ];

  return (
    <div className="space-y-8 pb-4">
      {/* Hero Section */}
      <section className="ml-hero rounded-[28px] p-6 sm:p-9 lg:p-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-2" style={{ color: 'var(--ok)' }}>
                <LivePulseDot color="var(--ok)" />
                Auto GPS Active · Mumbai Corridor
              </span>
              <span className="hidden sm:inline opacity-35">|</span>
              <span className="inline-flex items-center gap-1.5" style={{ color: 'var(--warn)' }}>
                <Sparkles className="w-3.5 h-3.5" />
                AI Salt-Match Engine
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.07] tracking-tight">
              Emergency medicines, verified in real time.
            </h1>

            <p className="text-sm sm:text-base leading-relaxed max-w-xl" style={{ color: 'var(--text-secondary)' }}>
              Connect hospitals, clinics, and licensed 24×7 pharmacies directly to POS billing stock — instant salt alternatives, 15-minute holds, and OTP-verified cold-chain delivery.
            </p>

            {/* Quick Search Bar with Autocomplete */}
            <div className="relative max-w-xl space-y-3">
              <form onSubmit={handleSearch}>
                <div
                  className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl border shadow-sm"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
                >
                  <div className="flex-1 flex items-center gap-2.5 px-3 h-11">
                    <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--brand)' }} />
                    <input
                      value={query}
                      onFocus={() => setShowSuggest(true)}
                      onBlur={() => setTimeout(() => setShowSuggest(false), 160)}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setShowSuggest(true);
                      }}
                      placeholder="Search Meronem 1g, Augmentin 625, Adrenor…"
                      className="w-full bg-transparent outline-none text-sm sm:text-base"
                    />
                  </div>
                  <Button type="submit" size="lg" className="h-11 px-5 shrink-0">
                    Find Stock <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </form>

              {showSuggest && suggestions.length > 0 && (
                <div
                  className="absolute left-0 right-0 top-14 z-30 rounded-2xl border p-1.5 shadow-xl"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
                >
                  {suggestions.map((med) => (
                    <button
                      key={med.id}
                      type="button"
                      onMouseDown={() => navigate(`/search?q=${encodeURIComponent(med.brand)}`)}
                      className="w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <span>
                        <strong className="block">{med.brand}</strong>
                        <span style={{ color: 'var(--text-secondary)' }}>{med.salt}</span>
                      </span>
                      <Badge tone={med.coldChain ? 'brand' : 'neutral'}>₹{med.price}</Badge>
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                  Quick lookup:
                </span>
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => navigate(`/search?q=${encodeURIComponent(chip)}`)}
                    className="px-2.5 py-1 rounded-full border font-semibold cursor-pointer transition-colors hover:border-[var(--brand)]"
                    style={{
                      background: 'var(--bg-surface)',
                      borderColor: 'var(--border-default)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cold-Chain Emergency Kit Visual Card */}
          <div className="lg:col-span-5">
            <div
              className="relative rounded-[24px] overflow-hidden border aspect-[4/3]"
              style={{ borderColor: 'var(--border-default)', boxShadow: 'var(--shadow-hover)' }}
            >
              <img
                src={`${import.meta.env.BASE_URL}images/medilink-hero.jpg`}
                alt="Cold-chain emergency medicine kit"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'linear-gradient(180deg, rgba(11,27,34,0.02) 45%, rgba(11,27,34,0.44) 100%)' }}
              />
              <div className="ml-glass absolute top-3.5 right-3.5 rounded-2xl px-3.5 py-2 flex items-center gap-2.5">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                >
                  <Clock className="w-4 h-4" />
                </span>
                <div className="leading-tight">
                  <div className="text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                    Avg. Dispatch
                  </div>
                  <div className="text-sm font-extrabold tabular-nums">14 min</div>
                </div>
              </div>
              <div className="ml-glass absolute bottom-3.5 left-3.5 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}
                >
                  <ThermometerSnowflake className="w-4 h-4" />
                </span>
                <div className="leading-tight">
                  <div className="text-xs font-bold">2–8°C Cold-Chain Ready</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {medicines.length} ICU &amp; Rx salts synced
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust & Helpline Strip */}
        <div
          className="mt-8 pt-5 border-t grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div className="flex items-center gap-2">
            <PhoneCall className="w-4 h-4 shrink-0" style={{ color: 'var(--urgent)' }} />
            <span>
              <strong className="tabular-nums">108 · 102 · 112</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>Helplines</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--ok)' }} />
            <span>
              <strong>Form 20/21</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>Verified Stores</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ReceiptText className="w-4 h-4 shrink-0" style={{ color: 'var(--brand)' }} />
            <span>
              <strong>Auto-Billing</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>POS Stock Sync</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 shrink-0" style={{ color: 'var(--warn)' }} />
            <span>
              <strong>OTP Handover</strong>{' '}
              <span style={{ color: 'var(--text-secondary)' }}>Verified Cold-Chain</span>
            </span>
          </div>
        </div>
      </section>

      {/* Live Metrics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Connected Hospitals', value: HOSPITAL_ANCHORS.length, sub: 'Auto-GPS ER anchors', color: 'var(--brand)', bg: 'var(--brand-soft)', Icon: Building2 },
          { label: 'Verified Pharmacies', value: stores.length, sub: `${stores.filter((s) => s.isOpen).length} open right now`, color: 'var(--ok)', bg: 'var(--ok-bg)', Icon: Store },
          { label: 'Catalog Count', value: medicines.length, sub: 'AI salt-mapped SKUs', color: 'var(--warn)', bg: 'var(--warn-bg)', Icon: Pill },
          { label: 'Active Deliveries', value: activeDeliveries.length, sub: 'OTP-verified dispatch', color: 'var(--urgent)', bg: 'var(--urgent-bg)', Icon: Truck },
        ].map(({ label, value, sub, color, bg, Icon }) => (
          <Card key={label} className="p-4 sm:p-5 flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {label}
              </div>
              <div className="text-3xl font-extrabold tabular-nums mt-1.5">{value}</div>
              <div className="text-[11px] font-medium mt-1" style={{ color }}>
                {sub}
              </div>
            </div>
            <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: bg, color }}>
              <Icon className="w-5 h-5" />
            </span>
          </Card>
        ))}
      </section>

      {/* Live Active Dispatch Banner */}
      {featured && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge tone="ok">
                  <LivePulseDot color="var(--ok)" /> Live Active Dispatch
                </Badge>
                <span className="font-mono font-bold" style={{ color: 'var(--brand)' }}>
                  #{featured.id}
                </span>
                <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                  ETA <strong>{featured.etaMinutes} min</strong>
                </span>
              </div>
              <h2 className="text-lg font-bold truncate">
                {featured.medicineBrand}{' '}
                <span className="font-normal text-sm" style={{ color: 'var(--text-secondary)' }}>
                  × {featured.qty}
                </span>
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                From <strong>{featured.storeName}</strong> to <strong>{featured.destination}</strong>
              </p>
              <div className="h-2 rounded-full overflow-hidden max-w-xl" style={{ background: 'var(--bg-subtle)' }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%`, background: 'var(--ok)' }}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                className="px-3.5 py-2 rounded-xl border text-center"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  OTP
                </div>
                <div className="font-mono text-base font-extrabold tracking-widest tabular-nums" style={{ color: 'var(--brand)' }}>
                  {featured.otp}
                </div>
              </div>
              <Link to={`/delivery/${featured.id}`}>
                <Button>
                  Track Live <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Role Portal Launcher */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Role Portal Launcher</h2>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            One-click entry into each authenticated RBAC workspace.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {portals.map(({ role, title, desc, path, Icon, color, bg }) => (
            <button
              key={role}
              type="button"
              onClick={() => openPortal(role, path)}
              className="ml-card-hover group rounded-2xl p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-3">
                <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: bg, color }}>
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold">{title}</h3>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {desc}
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold inline-flex items-center gap-1" style={{ color: 'var(--brand)' }}>
                Open {role === 'USER' ? 'Locator' : 'Portal'}
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
