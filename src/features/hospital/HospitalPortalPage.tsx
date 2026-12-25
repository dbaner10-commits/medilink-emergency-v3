import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CreditCard, Search, Siren, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import { useAuthStore } from '../../store/useAuthStore';
import { mockApi } from '../../services/mockApi';
import type { WardUrgency } from '../../types/medilink';
import { formatINR, formatTimeAgo } from '../../utils/geo';
import { Badge, Button, Card } from '../../components/ui';

const WARDS = ['ICU Ward 3', 'Trauma Bay 1', 'NICU', 'Emergency Bay', 'Cardiac Care Unit'];

export default function HospitalPortalPage() {
  const { user } = useAuthStore();
  const {
    medicines,
    wardRequests,
    hospitalCreditUsed,
    hospitalCreditLimit,
  } = useMediLinkStore();

  const [ward, setWard] = useState(WARDS[0]);
  const [medBrand, setMedBrand] = useState(medicines[0]?.brand ?? 'Meropenem 1g Injection');
  const [qty, setQty] = useState(2);
  const [urgency, setUrgency] = useState<WardUrgency>('STAT_CRITICAL');
  const [dispatchNow, setDispatchNow] = useState(true);
  const [filterUrgency, setFilterUrgency] = useState<'ALL' | WardUrgency>('ALL');
  const [submitting, setSubmitting] = useState(false);

  const visibleRequests = wardRequests.filter((w) =>
    filterUrgency === 'ALL' ? true : w.urgency === filterUrgency
  );
  const availableCredit = Math.max(0, hospitalCreditLimit - hospitalCreditUsed);
  const creditPct = Math.min(100, Math.round((hospitalCreditUsed / hospitalCreditLimit) * 100));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const wr = await mockApi.createWardRequest({
        hospitalName: user?.organization || 'City General Hospital',
        ward,
        medicineBrand: medBrand,
        qty,
        urgency,
        requestedBy: user?.name || 'ER Duty Doctor',
        dispatchNow,
      });
      toast.success(
        wr.linkedOrderId
          ? `Ward Request #${wr.id} dispatched as Order #${wr.linkedOrderId}`
          : `Ward Request #${wr.id} queued`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Ward Requests', value: wardRequests.filter((w) => w.status !== 'FULFILLED').length, tone: 'var(--brand)' },
          { label: 'STAT Critical Orders', value: wardRequests.filter((w) => w.urgency === 'STAT_CRITICAL').length, tone: 'var(--urgent)' },
          { label: 'Available Credit Limit', value: formatINR(availableCredit), tone: 'var(--ok)' },
          { label: 'Avg. ER Delivery', value: '11 min', tone: 'var(--warn)' },
        ].map((k) => (
          <Card key={k.label} className="p-4 sm:p-5">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {k.label}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1.5" style={{ color: k.tone }}>
              {k.value}
            </div>
          </Card>
        ))}
      </div>

      {/* Credit Ledger Bar */}
      <Card className="p-4 sm:p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold inline-flex items-center gap-1.5">
            <CreditCard className="w-4 h-4" style={{ color: 'var(--brand)' }} />
            Hospital Credit Ledger
          </span>
          <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            Used <strong>{formatINR(hospitalCreditUsed)}</strong> / {formatINR(hospitalCreditLimit)} ({creditPct}%)
          </span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle)' }}>
          <div className="h-full rounded-full transition-all" style={{ width: `${creditPct}%`, background: 'var(--brand)' }} />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* New Ward Requisition Form */}
        <Card className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Siren className="w-5 h-5" style={{ color: 'var(--urgent)' }} />
            <h2 className="text-base font-bold">New Emergency Ward Request</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold mb-1">Ward / Department</label>
              <select value={ward} onChange={(e) => setWard(e.target.value)} className="w-full h-10 px-3 rounded-xl text-xs font-semibold ml-input">
                {WARDS.map((w) => (
                  <option key={w} value={w}>{w}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Medicine</label>
              <select value={medBrand} onChange={(e) => setMedBrand(e.target.value)} className="w-full h-10 px-3 rounded-xl text-xs font-semibold ml-input">
                {medicines.map((m) => (
                  <option key={m.id} value={m.brand}>
                    {m.brand} — {m.salt.split(' ')[0]} ({formatINR(m.price)})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full h-10 px-3 rounded-xl text-sm ml-input tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Urgency</label>
                <select value={urgency} onChange={(e) => setUrgency(e.target.value as WardUrgency)} className="w-full h-10 px-3 rounded-xl text-xs font-semibold ml-input">
                  <option value="STAT_CRITICAL">STAT Critical</option>
                  <option value="URGENT">Urgent</option>
                  <option value="ROUTINE">Routine</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={dispatchNow}
                onChange={(e) => setDispatchNow(e.target.checked)}
                className="accent-[var(--brand)]"
              />
              Auto-dispatch express Hospital Credit delivery immediately
            </label>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Submit ER Requisition'}
            </Button>
          </form>

          <Link to={`/search?q=${encodeURIComponent(medBrand)}`} className="block">
            <Button variant="outline" size="sm" className="w-full">
              <Search className="w-3.5 h-3.5" /> Find Nearest Stock for {medBrand}
            </Button>
          </Link>
        </Card>

        {/* Ward Orders Table */}
        <Card className="lg:col-span-7 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">Live Ward Requisitions</h2>
            <div className="flex gap-1.5 text-xs">
              {(['ALL', 'STAT_CRITICAL', 'URGENT', 'ROUTINE'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setFilterUrgency(u)}
                  className="px-2.5 py-1 rounded-full border font-semibold cursor-pointer"
                  style={{
                    background: filterUrgency === u ? 'var(--brand)' : 'var(--bg-subtle)',
                    color: filterUrgency === u ? 'var(--brand-fg)' : 'var(--text-secondary)',
                    borderColor: filterUrgency === u ? 'var(--brand)' : 'var(--border-default)',
                  }}
                >
                  {u === 'ALL' ? 'All' : u === 'STAT_CRITICAL' ? 'STAT' : u}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {visibleRequests.map((w) => (
              <div
                key={w.id}
                className="rounded-xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold" style={{ color: 'var(--brand)' }}>
                      {w.id}
                    </span>
                    <Badge tone={w.urgency === 'STAT_CRITICAL' ? 'urgent' : w.urgency === 'URGENT' ? 'warn' : 'neutral'}>
                      {w.urgency.replace('_', ' ')}
                    </Badge>
                    <Badge tone={w.status === 'FULFILLED' ? 'ok' : w.status === 'DISPATCHED' ? 'brand' : 'neutral'}>
                      {w.status}
                    </Badge>
                  </div>
                  <div className="text-sm font-bold">
                    {w.medicineBrand} × {w.qty}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {w.ward} · {w.requestedBy} · {formatTimeAgo(w.createdAt)}
                  </div>
                </div>

                {w.linkedOrderId ? (
                  <Link to={`/delivery/${w.linkedOrderId}`} className="shrink-0">
                    <Button size="sm">
                      <Truck className="w-3.5 h-3.5" /> Track <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                ) : (
                  <Link to={`/search?q=${encodeURIComponent(w.medicineBrand)}`} className="shrink-0">
                    <Button variant="outline" size="sm">
                      Locate Stock
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
