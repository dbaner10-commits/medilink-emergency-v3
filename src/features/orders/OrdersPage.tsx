import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import { HOSPITAL_ANCHORS } from '../../data/seedData';
import type { SearchResultRow, StockHold } from '../../types/medilink';
import { formatINR } from '../../utils/geo';
import { Badge, Button, Card } from '../../components/ui';
import { EmptyState } from '../../components/common';
import CheckoutDrawer from '../search/CheckoutDrawer';

function formatCountdown(expiresAt: string, nowMs: number): { label: string; expired: boolean; urgent: boolean } {
  const secLeft = Math.max(0, Math.floor((new Date(expiresAt).getTime() - nowMs) / 1000));
  const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
  const ss = String(secLeft % 60).padStart(2, '0');
  return { label: `${mm}:${ss}`, expired: secLeft === 0, urgent: secLeft > 0 && secLeft < 180 };
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const { holds, orders, stores, medicines, selectedHospitalId, cancelHold, expireHold } = useMediLinkStore();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [orderTab, setOrderTab] = useState<'ACTIVE' | 'DELIVERED'>('ACTIVE');
  const [convertingHold, setConvertingHold] = useState<{ row: SearchResultRow; hold: StockHold } | null>(null);

  const hospital = HOSPITAL_ANCHORS.find((h) => h.id === selectedHospitalId) ?? HOSPITAL_ANCHORS[0];

  // Real 1-second countdown ticker with automatic expiration & stock restore
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      const currentHolds = useMediLinkStore.getState().holds;
      currentHolds.forEach((h) => {
        if (h.status === 'ACTIVE' && new Date(h.expiresAt).getTime() <= current) {
          expireHold(h.id);
          toast.info(`Hold #${h.id} expired — ${h.qty} unit(s) restored to ${h.storeName}`);
        }
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [expireHold]);

  const activeHolds = holds.filter((h) => h.status === 'ACTIVE');
  const pastHolds = holds.filter((h) => h.status !== 'ACTIVE');
  const visibleOrders = orders.filter((o) =>
    orderTab === 'ACTIVE' ? o.status !== 'DELIVERED' : o.status === 'DELIVERED'
  );

  const handleConvertToDelivery = (hold: StockHold) => {
    const store = stores.find((s) => s.id === hold.storeId);
    const med = medicines.find((m) => m.brand === hold.medicineBrand);
    if (!store || !med) return;
    setConvertingHold({
      hold,
      row: {
        store,
        matchBrand: med.brand,
        salt: med.salt,
        schedule: med.schedule,
        coldChain: med.coldChain,
        icuCritical: med.icuCritical,
        price: hold.unitPrice,
        stockQty: hold.qty,
        exactMatch: true,
        distanceMeters: store.distanceMeters,
        etaMinutes: store.etaMinutes,
      },
    });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Deliveries &amp; Live 15-Minute Holds</h1>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Holds auto-expire at 00:00 and restore reserved stock back to the pharmacy.
          </p>
        </div>
        <Link to="/search">
          <Button>+ Find Medicine</Button>
        </Link>
      </div>

      {/* Active Counter Holds */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <Clock className="w-4 h-4" style={{ color: 'var(--warn)' }} />
            Active Counter Holds ({activeHolds.length})
          </h2>
        </div>

        {activeHolds.length === 0 ? (
          <Card className="p-6 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
            No active counter holds. Reserve any stocked medicine for 15 minutes from Find Medicine.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeHolds.map((h) => {
              const cd = formatCountdown(h.expiresAt, nowMs);
              return (
                <Card key={h.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold" style={{ color: 'var(--brand)' }}>
                        Token #{h.id}
                      </span>
                      <h3 className="text-base font-bold mt-0.5">
                        {h.medicineBrand} × {h.qty}
                      </h3>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {h.storeName} · {formatINR(h.unitPrice * h.qty)}
                      </p>
                    </div>
                    <div
                      className="px-3 py-1.5 rounded-xl border text-center shrink-0"
                      style={{
                        background: cd.urgent ? 'var(--urgent-bg)' : 'var(--warn-bg)',
                        borderColor: cd.urgent ? 'var(--urgent-border)' : 'var(--warn-border)',
                        color: cd.urgent ? 'var(--urgent)' : 'var(--warn)',
                      }}
                    >
                      <div className="text-[10px] font-bold uppercase tracking-wide">Time Left</div>
                      <div className="font-mono text-base font-extrabold tabular-nums">{cd.label}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ok" size="sm" className="flex-1" onClick={() => handleConvertToDelivery(h)}>
                      <Truck className="w-3.5 h-3.5" /> Convert to Delivery
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        cancelHold(h.id);
                        toast.info(`Hold #${h.id} cancelled — stock released.`);
                      }}
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {pastHolds.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {pastHolds.slice(0, 4).map((h) => (
              <Badge key={h.id} tone="neutral">
                #{h.id} · {h.medicineBrand} ({h.status})
              </Badge>
            ))}
          </div>
        )}
      </section>

      {/* Deliveries List */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold inline-flex items-center gap-2">
            <PackageCheck className="w-4 h-4" style={{ color: 'var(--ok)' }} />
            Delivery Orders
          </h2>
          <div
            className="inline-flex p-1 rounded-xl border text-xs font-semibold"
            style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
          >
            {(['ACTIVE', 'DELIVERED'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setOrderTab(tab)}
                className="px-3.5 py-1 rounded-lg cursor-pointer"
                style={{
                  background: orderTab === tab ? 'var(--bg-surface)' : 'transparent',
                  color: orderTab === tab ? 'var(--brand)' : 'var(--text-secondary)',
                }}
              >
                {tab === 'ACTIVE'
                  ? `Active (${orders.filter((o) => o.status !== 'DELIVERED').length})`
                  : `Delivered (${orders.filter((o) => o.status === 'DELIVERED').length})`}
              </button>
            ))}
          </div>
        </div>

        {visibleOrders.length === 0 ? (
          <EmptyState
            icon={<Truck className="w-5 h-5" />}
            title={`No ${orderTab.toLowerCase()} delivery orders`}
            description="Place an express order from Find Medicine to track a live cold-chain courier."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleOrders.map((o) => (
              <Card key={o.id} interactive className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold" style={{ color: 'var(--brand)' }}>
                    #{o.id}
                  </span>
                  <Badge tone={o.status === 'DELIVERED' ? 'ok' : 'brand'}>
                    {o.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <div>
                  <h3 className="text-base font-bold">
                    {o.medicineBrand} × {o.qty}
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {o.storeName} → {o.destination}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1 text-xs tabular-nums">
                  <span>
                    OTP: <strong className="font-mono">{o.otp}</strong> ·{' '}
                    <strong>{formatINR(o.total)}</strong>
                  </span>
                  <Link to={`/delivery/${o.id}`}>
                    <Button size="sm">
                      Track Live <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <CheckoutDrawer
        row={convertingHold?.row ?? null}
        hospital={hospital}
        fromHoldId={convertingHold?.hold.id}
        initialQty={convertingHold?.hold.qty}
        onClose={() => setConvertingHold(null)}
        onOrderCreated={(orderId) => navigate(`/delivery/${orderId}`)}
      />
    </div>
  );
}
