import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Radio,
  Search,
  Sparkles,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { HOSPITAL_ANCHORS } from '../../data/seedData';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import { mockApi, type SearchFilters, type SearchResponse } from '../../services/mockApi';
import type { SearchResultRow } from '../../types/medilink';
import { formatDistance, formatINR } from '../../utils/geo';
import { Badge, Button, Card, Modal, Skeleton } from '../../components/ui';
import { EmptyState, LivePulseDot } from '../../components/common';
import SearchMap from './SearchMap';
import CheckoutDrawer from './CheckoutDrawer';

const QUICK_TESTS = [
  'Meropenem 1g Injection',
  'Meronem 1g',
  'Augmentin 625 Duo',
  'Adrenor 1mg IV',
  'Clexane 40mg',
  'Lantus SoloStar',
  'Dolo 650',
];

export default function SearchPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { selectedHospitalId, setHospitalAnchor, stores } = useMediLinkStore();

  const initialQuery = params.get('q') ?? 'Meropenem 1g Injection';
  const [inputQuery, setInputQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [filters, setFilters] = useState<SearchFilters>({
    openNow: true,
    only24x7: false,
    sameSalt: true,
    icuOnly: false,
    coldChainOnly: false,
  });
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState('apollo');
  const [checkoutRow, setCheckoutRow] = useState<SearchResultRow | null>(null);
  const [pingOpen, setPingOpen] = useState(false);

  const hospital = HOSPITAL_ANCHORS.find((h) => h.id === selectedHospitalId) ?? HOSPITAL_ANCHORS[0];

  // Debounce search input without losing focus
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(inputQuery);
      const next = new URLSearchParams(params);
      if (inputQuery.trim()) next.set('q', inputQuery.trim());
      else next.delete('q');
      setParams(next, { replace: true });
    }, 220);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputQuery]);

  // Execute async mockApi query
  useEffect(() => {
    let active = true;
    setLoading(true);
    mockApi
      .searchMedicines(debouncedQuery, selectedHospitalId, filters)
      .then((res) => {
        if (!active) return;
        setData(res);
        if (res.rows.length > 0 && !res.rows.some((r) => r.store.id === selectedStoreId)) {
          setSelectedStoreId(res.rows[0].store.id);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedQuery, selectedHospitalId, filters, stores, selectedStoreId]);

  const handleHold = async (row: SearchResultRow) => {
    try {
      const hold = await mockApi.createHold(row.store.id, row.matchBrand, Math.min(2, row.stockQty));
      toast.success(`Hold #${hold.id} locked at ${row.store.name} for 15 min`);
      navigate('/orders');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to lock hold');
    }
  };

  const handleConfirmPing = async () => {
    await mockApi.sendQuickPing(
      debouncedQuery,
      hospital.name,
      stores.map((s) => s.id)
    );
    setPingOpen(false);
    toast.success(`Quick-Ping broadcasted to ${stores.length} nearby pharmacies!`);
  };

  const toggleFilter = (key: keyof SearchFilters) =>
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));

  const resetFilters = () =>
    setFilters({ openNow: false, only24x7: false, sameSalt: true, icuOnly: false, coldChainOnly: false });

  const rows = data?.rows ?? [];

  return (
    <div className="space-y-4">
      {/* Search & Controls Bar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="flex-1 relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--brand)' }}
            />
            <input
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Search brand or chemical salt (e.g., Meronem 1g, Paracetamol)…"
              className="w-full h-11 pl-10 pr-4 rounded-xl text-sm ml-input"
            />
          </div>
          <select
            value={selectedHospitalId}
            onChange={(e) => setHospitalAnchor(e.target.value)}
            className="h-11 px-3.5 rounded-xl text-xs font-bold ml-input shrink-0"
            aria-label="Hospital GPS anchor"
          >
            {HOSPITAL_ANCHORS.map((h) => (
              <option key={h.id} value={h.id}>
                Auto-GPS: {h.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['openNow', 'Open Now'],
              ['only24x7', '24×7 Only'],
              ['sameSalt', 'Same Salt OK'],
              ['icuOnly', 'ICU Stock'],
              ['coldChainOnly', 'Cold-Chain'],
            ] as [keyof SearchFilters, string][]
          ).map(([key, label]) => {
            const on = filters[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleFilter(key)}
                className="px-3 py-1 rounded-full border text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  background: on ? 'var(--brand)' : 'var(--bg-surface)',
                  color: on ? 'var(--brand-fg)' : 'var(--text-secondary)',
                  borderColor: on ? 'var(--brand)' : 'var(--border-default)',
                }}
              >
                {label}
              </button>
            );
          })}

          <span className="mx-1 opacity-30 hidden sm:inline">|</span>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_TESTS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setInputQuery(sample)}
                className="px-2.5 py-1 rounded-full border text-[11px] font-medium whitespace-nowrap cursor-pointer"
                style={{
                  background: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-secondary)',
                }}
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* AI Salt-Match Banner */}
      {!loading && data?.bestAlternative && data.matchedMedicine && (
        <section
          className="ml-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            background: 'var(--warn-bg)',
            borderColor: 'var(--warn-border)',
            borderLeft: '4px solid var(--warn)',
          }}
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="warn">
                <Sparkles className="w-3.5 h-3.5" /> AI Salt-Match · 99% chemical match
              </Badge>
              {data.exactInStockCount === 0 && (
                <Badge tone="urgent">Exact brand out of stock nearby</Badge>
              )}
            </div>
            <h2 className="text-sm sm:text-base font-bold">
              &ldquo;{data.matchedMedicine.brand}&rdquo; → Same salt in &ldquo;{data.bestAlternative.matchBrand}&rdquo;
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Salt: <strong style={{ color: 'var(--text-primary)' }}>{data.matchedMedicine.salt}</strong> ·{' '}
              <strong>{data.bestAlternative.store.name}</strong> ({formatDistance(data.bestAlternative.distanceMeters)}) ·{' '}
              <strong className="tabular-nums">{formatINR(data.bestAlternative.price)}</strong>
              {data.priceSavings > 0 && (
                <span
                  className="ml-2 px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums"
                  style={{ background: 'var(--ok-bg)', color: 'var(--ok)' }}
                >
                  Save {formatINR(data.priceSavings)}
                </span>
              )}
            </p>
          </div>
          <Button variant="warn" onClick={() => handleHold(data.bestAlternative!)} className="shrink-0">
            Hold Alt ({data.bestAlternative.stockQty} left)
          </Button>
        </section>
      )}

      {/* Split View: Results + Interactive Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <div>
              <h1 className="text-lg font-extrabold">
                {loading
                  ? 'Searching nearby verified stores…'
                  : `${rows.length} Nearest Pharmacies (${rows.filter((r) => r.stockQty > 0).length} Available · ${rows.filter((r) => r.stockQty === 0).length} Out of Stock)`}
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Ranked from {hospital.name} ({hospital.zone}) · Exact → AI Salt Alt → Out of Stock
              </p>
            </div>
            <Badge tone="ok" className="hidden sm:inline-flex">
              <LivePulseDot color="var(--ok)" /> Live GPS
            </Badge>
          </div>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-36 w-full" />
              <Skeleton className="h-36 w-full" />
            </div>
          ) : rows.length === 0 ? (
            <EmptyState
              icon={<Search className="w-5 h-5" />}
              title="No pharmacies match your current filters"
              description="Try disabling 24×7, ICU, or Cold-Chain filters to view all nearby verified stores."
              action={
                <Button variant="outline" onClick={resetFilters}>
                  Reset Filters
                </Button>
              }
            />
          ) : (
            rows.map((row) => {
              const out = row.stockQty === 0;
              const selected = row.store.id === selectedStoreId;
              return (
                <Card
                  key={row.store.id}
                  interactive={!out}
                  onClick={() => setSelectedStoreId(row.store.id)}
                  className={`p-4 sm:p-5 cursor-pointer ${out ? 'opacity-85' : ''}`}
                  style={{
                    ...(out ? { borderStyle: 'dashed', background: 'var(--bg-subtle)' } : {}),
                    ...(selected
                      ? {
                          borderColor: 'var(--brand)',
                          boxShadow: '0 0 0 2px color-mix(in srgb, var(--brand) 22%, transparent), var(--shadow-hover)',
                        }
                      : {}),
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold">{row.store.name}</h2>
                        <Badge tone="neutral">{row.store.hoursLabel}</Badge>
                        <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
                          #{row.store.licenseNo}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        <strong style={{ color: 'var(--text-primary)' }}>{formatDistance(row.distanceMeters)}</strong>
                        <span>· {row.etaMinutes} min ETA</span>
                        <span>·</span>
                        <strong style={{ color: 'var(--brand)' }}>{formatINR(row.price)} / unit</strong>
                        <Badge tone={row.schedule === 'OTC' ? 'ok' : 'neutral'}>{row.schedule}</Badge>
                        {row.coldChain && !out && (
                          <Badge tone="brand">
                            <ThermometerSnowflake className="w-3 h-3" /> Cold-Chain
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {out ? (
                          <Badge tone="neutral">Out of Stock · 0 units</Badge>
                        ) : !row.exactMatch ? (
                          <Badge tone="warn">AI Salt Alt · {row.stockQty} left</Badge>
                        ) : row.stockQty <= 2 ? (
                          <Badge tone="urgent">Low Stock · {row.stockQty} left</Badge>
                        ) : (
                          <Badge tone="ok">In Stock · {row.stockQty} units</Badge>
                        )}
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          POS Verified · Bill #{row.store.lastSyncedBill}
                        </span>
                      </div>

                      {!out && row.aiNote && (
                        <div className="text-xs font-medium flex items-center gap-1.5" style={{ color: 'var(--warn)' }}>
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>{row.aiNote} · Confirm with doctor</span>
                        </div>
                      )}

                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {out ? (
                          <span style={{ color: 'var(--urgent)' }}>
                            Currently unavailable here — send Quick-Ping to 5 nearby stores.
                          </span>
                        ) : (
                          <>
                            <strong style={{ color: 'var(--text-primary)' }}>{row.matchBrand}</strong> · {row.salt}
                          </>
                        )}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} />
                          {row.store.address}
                        </span>
                        <a
                          href={`tel:${row.store.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-semibold hover:underline"
                          style={{ color: 'var(--brand)' }}
                        >
                          <Phone className="w-3.5 h-3.5" /> {row.store.phone}
                        </a>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0 sm:w-40">
                      {out ? (
                        <>
                          <Button variant="outline" disabled className="flex-1 sm:flex-none">
                            Out of Stock
                          </Button>
                          <Button
                            variant="urgent"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPingOpen(true);
                            }}
                            className="flex-1 sm:flex-none"
                          >
                            <Radio className="w-3.5 h-3.5" /> Quick-Ping Nearby
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleHold(row);
                            }}
                            className="flex-1 sm:flex-none"
                          >
                            Hold 15 Min
                          </Button>
                          <Button
                            variant="ok"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCheckoutRow(row);
                            }}
                            className="flex-1 sm:flex-none"
                          >
                            <Truck className="w-3.5 h-3.5" /> Order Delivery
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Sticky Leaflet Map */}
        <div className="lg:col-span-5">
          <Card className="overflow-hidden lg:sticky lg:top-20">
            <div
              className="px-4 py-3 border-b flex items-center justify-between text-xs"
              style={{ borderColor: 'var(--border-default)' }}
            >
              <span className="font-bold">Live Leaflet Map · {hospital.name}</span>
              <span className="flex items-center gap-2.5" style={{ color: 'var(--text-secondary)' }}>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ background: 'var(--ok)' }} /> Stock
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ background: 'var(--warn)' }} /> Alt
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-500" /> Out
                </span>
              </span>
            </div>
            <SearchMap
              hospital={hospital}
              rows={rows}
              selectedStoreId={selectedStoreId}
              onSelectStore={setSelectedStoreId}
            />
          </Card>
        </div>
      </div>

      {/* Checkout Drawer */}
      <CheckoutDrawer
        row={checkoutRow}
        hospital={hospital}
        onClose={() => setCheckoutRow(null)}
        onOrderCreated={(orderId) => navigate(`/delivery/${orderId}`)}
      />

      {/* Quick-Ping Broadcast Modal */}
      <Modal
        open={pingOpen}
        onClose={() => setPingOpen(false)}
        title="Broadcast Quick-Ping Nearby"
        subtitle={`Alerting ${stores.length} verified pharmacies near ${hospital.name}`}
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            This sends a high-priority 60-second stock request for <strong>{debouncedQuery}</strong> to every licensed 24×7 pharmacy around your hospital GPS anchor.
          </p>
          <div className="space-y-2">
            {stores.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl border text-xs"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
              >
                <span className="font-bold">{s.name}</span>
                <span className="font-mono" style={{ color: 'var(--text-secondary)' }}>
                  #{s.licenseNo}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setPingOpen(false)}>
              Cancel
            </Button>
            <Button variant="urgent" onClick={handleConfirmPing}>
              <Radio className="w-3.5 h-3.5" /> Broadcast Now
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
