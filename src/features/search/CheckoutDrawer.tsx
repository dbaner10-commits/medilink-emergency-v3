import { useState } from 'react';
import { FileUp, ShieldAlert, ThermometerSnowflake } from 'lucide-react';
import { toast } from 'sonner';
import type { HospitalAnchor, PaymentMode, SearchResultRow } from '../../types/medilink';
import { useAuthStore } from '../../store/useAuthStore';
import { mockApi } from '../../services/mockApi';
import { formatINR } from '../../utils/geo';
import { Badge, Button, Drawer } from '../../components/ui';

export default function CheckoutDrawer({
  row,
  hospital,
  fromHoldId,
  initialQty,
  onClose,
  onOrderCreated,
}: {
  row: SearchResultRow | null;
  hospital: HospitalAnchor;
  fromHoldId?: string;
  initialQty?: number;
  onClose: () => void;
  onOrderCreated: (orderId: string) => void;
}) {
  const { user } = useAuthStore();
  const [qty, setQty] = useState(initialQty ?? 1);
  const [destination, setDestination] = useState(
    user?.ward ? `${hospital.name} — ${user.ward}` : `${hospital.name} — Main Gate`
  );
  const [paymentMode, setPaymentMode] = useState<PaymentMode>(
    user?.role === 'HOSPITAL' ? 'Hospital Credit' : 'UPI'
  );
  const [rxFile, setRxFile] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  if (!row) return null;

  const requiresRx = row.schedule === 'Schedule H' || row.schedule === 'Schedule H1';
  const maxQty = Math.max(1, fromHoldId ? initialQty ?? 1 : row.stockQty);
  const subTotal = row.price * qty;
  const gst = Math.round(subTotal * 0.12);
  const deliveryFee = user?.role === 'HOSPITAL' ? 0 : 49;
  const total = subTotal + gst + deliveryFee;

  const paymentOptions: PaymentMode[] =
    user?.role === 'HOSPITAL' ? ['Hospital Credit', 'UPI', 'Card'] : ['UPI', 'Card', 'Cash'];

  const handleConfirm = async () => {
    if (requiresRx && !rxFile) {
      toast.error(`Please attach a prescription file for ${row.schedule} medicine.`);
      return;
    }
    setSubmitting(true);
    try {
      const order = await mockApi.createOrder({
        storeId: row.store.id,
        medicineBrand: row.matchBrand,
        qty,
        destination: destination.trim() || `${hospital.name} — Main Gate`,
        destLat: hospital.lat,
        destLng: hospital.lng,
        paymentMode,
        orderedByRole: user?.role ?? 'USER',
        prescriptionFileName: rxFile || undefined,
        fromHoldId,
      });
      toast.success(`Order #${order.id} placed! OTP: ${order.otp}`);
      onClose();
      onOrderCreated(order.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer
      open={Boolean(row)}
      onClose={onClose}
      title="Express Delivery Checkout"
      subtitle={`${row.store.name} · Auto-GST Paybill`}
    >
      <div className="space-y-5">
        <div
          className="rounded-2xl p-4 border space-y-1.5"
          style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <strong className="text-sm">{row.matchBrand}</strong>
            <Badge tone={row.schedule === 'OTC' ? 'ok' : 'warn'}>{row.schedule}</Badge>
            {row.coldChain && (
              <Badge tone="brand">
                <ThermometerSnowflake className="w-3 h-3" /> 2–8°C
              </Badge>
            )}
          </div>
          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {row.salt} · {formatINR(row.price)} / unit
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Quantity</label>
            <input
              type="number"
              min={1}
              max={maxQty}
              disabled={Boolean(fromHoldId)}
              value={qty}
              onChange={(e) => setQty(Math.min(maxQty, Math.max(1, Number(e.target.value) || 1)))}
              className="w-full h-10 px-3 rounded-xl text-sm ml-input tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Payment Mode</label>
            <select
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
              className="w-full h-10 px-3 rounded-xl text-xs font-semibold ml-input"
            >
              {paymentOptions.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Delivery Destination</label>
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Hospital ward or patient gate address"
            className="w-full h-10 px-3 rounded-xl text-sm ml-input"
          />
        </div>

        {/* Prescription Dropzone */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Doctor Prescription {requiresRx ? '(Required)' : '(Optional)'}</span>
            {rxFile && (
              <button
                type="button"
                onClick={() => setRxFile('')}
                className="text-[11px] underline cursor-pointer"
                style={{ color: 'var(--urgent)' }}
              >
                Remove
              </button>
            )}
          </div>
          <label
            className="rounded-2xl border-2 border-dashed p-4 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-colors hover:border-[var(--brand)]"
            style={{
              background: rxFile ? 'var(--ok-bg)' : 'var(--bg-subtle)',
              borderColor: rxFile ? 'var(--ok-border)' : 'var(--border-strong)',
            }}
          >
            <FileUp className="w-5 h-5" style={{ color: rxFile ? 'var(--ok)' : 'var(--brand)' }} />
            <span className="text-xs font-bold">
              {rxFile ? rxFile : 'Click to attach Rx PDF / Photo (or tap mock slip below)'}
            </span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              className="sr-only"
              onChange={(e) => setRxFile(e.target.files?.[0]?.name || 'Dr_Verified_Rx.pdf')}
            />
          </label>
          {!rxFile && requiresRx && (
            <button
              type="button"
              onClick={() => setRxFile('Demo_Dr_Rao_Rx_2026.pdf')}
              className="text-[11px] font-bold underline cursor-pointer"
              style={{ color: 'var(--brand)' }}
            >
              Use sample verified prescription slip
            </button>
          )}
        </div>

        {/* Itemized GST Bill */}
        <div
          className="rounded-2xl p-4 border space-y-2 text-xs tabular-nums"
          style={{ borderColor: 'var(--border-default)' }}
        >
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>
              {row.matchBrand} × {qty}
            </span>
            <span>{formatINR(subTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>GST (12%)</span>
            <span>{formatINR(gst)}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: 'var(--text-secondary)' }}>Emergency Delivery</span>
            <span style={deliveryFee === 0 ? { color: 'var(--ok)', fontWeight: 700 } : undefined}>
              {deliveryFee === 0 ? 'FREE (Hospital)' : formatINR(deliveryFee)}
            </span>
          </div>
          <div
            className="border-t border-dashed pt-2 flex justify-between text-sm font-extrabold"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <span>Total ({paymentMode})</span>
            <span style={{ color: 'var(--brand)' }}>{formatINR(total)}</span>
          </div>
        </div>

        {requiresRx && (
          <div
            className="rounded-xl p-3 text-[11px] font-medium flex items-start gap-2 border"
            style={{ background: 'var(--warn-bg)', color: 'var(--warn)', borderColor: 'var(--warn-border)' }}
          >
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Keep the original {row.schedule} prescription ready for OTP handover verification.</span>
          </div>
        )}

        <Button size="lg" className="w-full" onClick={handleConfirm} disabled={submitting}>
          {submitting ? 'Generating Paybill…' : `Confirm Express Order · ${formatINR(total)}`}
        </Button>
      </div>
    </Drawer>
  );
}
