import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  KeyRound,
  Phone,
  Printer,
  ReceiptText,
  Star,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { DELIVERY_STAGES } from '../../data/seedData';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import { mockApi } from '../../services/mockApi';
import { formatINR } from '../../utils/geo';
import { Badge, Button, Card } from '../../components/ui';
import { LivePulseDot } from '../../components/common';
import DeliveryMap from './DeliveryMap';

export default function DeliveryPage() {
  const { orderId } = useParams();
  const order = useMediLinkStore((s) => s.orders.find((o) => o.id === orderId));
  const verifyOrderOtpAndDeliver = useMediLinkStore((s) => s.verifyOrderOtpAndDeliver);
  const [otpInput, setOtpInput] = useState('');
  const [busy, setBusy] = useState(false);

  if (!order) {
    return (
      <Card className="p-10 max-w-md mx-auto my-10 text-center space-y-3">
        <Truck className="w-8 h-8 mx-auto" style={{ color: 'var(--brand)' }} />
        <h1 className="text-lg font-bold">Order Not Found</h1>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Could not locate delivery #{orderId}.
        </p>
        <Link to="/orders">
          <Button>Back to Orders</Button>
        </Link>
      </Card>
    );
  }

  const currentIdx = DELIVERY_STAGES.findIndex((s) => s.key === order.status);
  const canSimulate = currentIdx < DELIVERY_STAGES.length - 1;
  const awaitingOtp = order.status === 'OUT_FOR_DELIVERY';

  const handleSimulateNext = async () => {
    setBusy(true);
    try {
      const updated = await mockApi.advanceOrder(order.id);
      toast.success(`Stage updated → ${updated.status.replace(/_/g, ' ')}`);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = verifyOrderOtpAndDeliver(order.id, otpInput);
    if (!ok) {
      toast.error(`Incorrect OTP. Hint for demo: ${order.otp}`);
      return;
    }
    toast.success('Handover OTP verified! Delivery marked DELIVERED.');
    setOtpInput('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <Link to="/orders">
          <Button variant="outline" size="sm">
            <ArrowLeft className="w-3.5 h-3.5" /> All Orders &amp; Holds
          </Button>
        </Link>
        {canSimulate && (
          <Button variant="ok" size="sm" onClick={handleSimulateNext} disabled={busy}>
            Simulate Next Stage →
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex flex-wrap items-center gap-2">
            Live Delivery Tracker{' '}
            <span className="font-mono text-xl" style={{ color: 'var(--brand)' }}>
              #{order.id}
            </span>
          </h1>
          <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            <strong>{order.medicineBrand}</strong> (×{order.qty}) · {order.storeName} → {order.destination}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {order.status !== 'DELIVERED' && (
            <Badge tone="brand" className="tabular-nums">
              ETA {order.etaMinutes} min
            </Badge>
          )}
          <Badge tone={order.status === 'DELIVERED' ? 'ok' : 'warn'}>
            {order.status.replace(/_/g, ' ')}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-5">
          <Card className="overflow-hidden no-print">
            <div
              className="px-4 py-3 border-b flex items-center justify-between text-xs"
              style={{ borderColor: 'var(--border-default)' }}
            >
              <span className="font-bold inline-flex items-center gap-2">
                <Truck className="w-4 h-4" style={{ color: 'var(--ok)' }} />
                Live Route Map · OpenStreetMap
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: 'var(--ok)' }}>
                <LivePulseDot color="var(--ok)" /> {order.coldChain ? `${order.coldChainTempC}°C OK` : 'Ambient'}
              </span>
            </div>
            <DeliveryMap order={order} />
          </Card>

          <Card className="p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold">6-Stage Delivery Timeline</h2>
            <ol className="relative">
              {DELIVERY_STAGES.map((stage, idx) => {
                const done = idx <= currentIdx;
                const active = idx === currentIdx;
                const isLast = idx === DELIVERY_STAGES.length - 1;
                const ev = order.timeline.find((t) => t.stage === stage.key);
                return (
                  <li key={stage.key} className={`relative flex items-start gap-3.5 ${isLast ? '' : 'pb-4'}`}>
                    {!isLast && (
                      <span
                        className="absolute left-[11px] top-6 bottom-0 w-0.5 rounded-full"
                        style={{ background: idx < currentIdx ? 'var(--ok)' : 'var(--border-default)' }}
                      />
                    )}
                    <span className="relative z-10 shrink-0 rounded-full p-0.5" style={{ background: 'var(--bg-surface)' }}>
                      {done ? (
                        <CheckCircle2
                          className="w-5 h-5"
                          style={{ color: active ? 'var(--brand)' : 'var(--ok)' }}
                        />
                      ) : (
                        <Circle className="w-5 h-5" style={{ color: 'var(--border-strong)' }} />
                      )}
                    </span>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-sm font-bold inline-flex items-center gap-2"
                          style={{ color: done ? 'var(--text-primary)' : 'var(--text-muted)' }}
                        >
                          {stage.title}
                          {active && order.status !== 'DELIVERED' && (
                            <Badge tone="brand">
                              <LivePulseDot color="var(--brand)" /> Live
                            </Badge>
                          )}
                        </span>
                        {ev?.timestamp && (
                          <span className="text-[11px] font-mono tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                            {new Date(ev.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: done ? 'var(--text-secondary)' : 'var(--text-muted)' }}>
                        {ev?.note ?? stage.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Handover OTP Ticket & Verification */}
          <Card
            className="p-5 space-y-3 no-print"
            style={{ background: 'var(--brand-soft)', borderColor: 'var(--brand)' }}
          >
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand)' }}>
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" /> Handover OTP Ticket
              </span>
              <Badge tone="brand">4-Digit</Badge>
            </div>
            <div className="flex gap-2">
              {order.otp.split('').map((digit, i) => (
                <span
                  key={i}
                  className="flex-1 h-14 rounded-xl border flex items-center justify-center font-mono text-2xl font-extrabold tabular-nums"
                  style={{ background: 'var(--bg-surface)', borderColor: 'var(--brand)', color: 'var(--brand)' }}
                >
                  {digit}
                </span>
              ))}
            </div>
            {awaitingOtp ? (
              <form onSubmit={handleVerifyOtp} className="pt-2 space-y-2">
                <label className="block text-xs font-semibold">Enter OTP to Confirm Handover</label>
                <div className="flex gap-2">
                  <input
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder={`Enter ${order.otp}`}
                    maxLength={4}
                    className="flex-1 h-10 px-3 rounded-xl font-mono text-sm ml-input tabular-nums"
                  />
                  <Button type="submit" variant="ok">
                    Verify
                  </Button>
                </div>
              </form>
            ) : (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {order.status === 'DELIVERED'
                  ? 'Handover OTP confirmed and delivery completed.'
                  : 'Share this OTP with the courier only after inspecting the sealed pack.'}
              </p>
            )}
          </Card>

          {/* Courier Card */}
          <Card className="p-5 space-y-3 no-print">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Assigned Courier
              </span>
              {order.coldChain && (
                <Badge tone="brand">
                  <ThermometerSnowflake className="w-3 h-3" /> {order.coldChainTempC}°C OK
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold flex items-center gap-1.5">
                  {order.riderName}
                  <Badge tone="warn">
                    <Star className="w-3 h-3 fill-current" /> {order.riderRating}
                  </Badge>
                </div>
                <div className="text-xs font-mono mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {order.vehicleNo}
                </div>
              </div>
              <a href={`tel:${order.riderPhone}`}>
                <Button size="sm">
                  <Phone className="w-3.5 h-3.5" /> Call
                </Button>
              </a>
            </div>
          </Card>

          {/* Printable GST Paybill */}
          <Card className="p-5 space-y-3 text-xs print-only-card">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider inline-flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                <ReceiptText className="w-3.5 h-3.5" /> Tax Paybill
              </span>
              <span className="font-mono font-bold">#{order.billNo}</span>
            </div>
            <div className="space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>
                  {order.medicineBrand} × {order.qty}
                </span>
                <span>{formatINR(order.unitPrice * order.qty)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>GST (12%)</span>
                <span>{formatINR(order.gst)}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--text-secondary)' }}>Emergency Delivery</span>
                <span style={order.deliveryFee === 0 ? { color: 'var(--ok)', fontWeight: 700 } : undefined}>
                  {order.deliveryFee === 0 ? 'FREE' : formatINR(order.deliveryFee)}
                </span>
              </div>
              <div
                className="border-t border-dashed pt-2.5 flex justify-between text-sm font-extrabold"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <span>Total ({order.paymentMode})</span>
                <span style={{ color: 'var(--brand)' }}>{formatINR(order.total)}</span>
              </div>
            </div>
            {order.prescriptionFileName && (
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Rx Attached: <strong>{order.prescriptionFileName}</strong>
              </div>
            )}
            <Button variant="outline" size="sm" className="w-full no-print" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" /> Print Receipt
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
