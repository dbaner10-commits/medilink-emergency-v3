import { useMemo, useState } from 'react';
import {
  Package,
  Printer,
  ReceiptText,
  Search,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import { mockApi } from '../../services/mockApi';
import type { Paybill, PaymentMode } from '../../types/medilink';
import { formatINR } from '../../utils/geo';
import { Badge, Button, Card, Modal } from '../../components/ui';

export default function PharmacyPortalPage() {
  const {
    stores,
    medicines,
    holds,
    orders,
    paybills,
    toggleStoreOpen,
    toggleStore24x7,
    restockMedicine,
  } = useMediLinkStore();

  const [storeId, setStoreId] = useState(stores[0]?.id ?? 'apollo');
  const [tab, setTab] = useState<'POS' | 'QUEUE' | 'INVENTORY'>('POS');
  const [billType, setBillType] = useState<'SALE' | 'PURCHASE'>('SALE');
  const [medBrand, setMedBrand] = useState(medicines[0]?.brand ?? 'Meropenem 1g Injection');
  const [qty, setQty] = useState(2);
  const [partyName, setPartyName] = useState('Walk-in Patient');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [receipt, setReceipt] = useState<Paybill | null>(null);
  const [invSearch, setInvSearch] = useState('');

  const store = stores.find((s) => s.id === storeId) ?? stores[0];
  const selectedMed = medicines.find((m) => m.brand === medBrand) ?? medicines[0];
  const currentStock = store.stock[medBrand] ?? 0;
  const previewNextStock = billType === 'SALE' ? Math.max(0, currentStock - qty) : currentStock + qty;
  const previewSub = selectedMed.price * qty;
  const previewGst = Math.round(previewSub * 0.12);

  const storeOrders = orders.filter((o) => o.storeId === store.id);
  const storeHolds = holds.filter((h) => h.storeId === store.id && h.status === 'ACTIVE');
  const storeBills = paybills.filter((b) => b.storeId === store.id);

  const filteredInventory = useMemo(() => {
    const q = invSearch.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) => m.brand.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
    );
  }, [invSearch, medicines]);

  const handleGenerateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const bill = await mockApi.recordPaybill({
        storeId: store.id,
        type: billType,
        medicineBrand: medBrand,
        qty,
        partyName: partyName.trim() || 'Walk-in Patient',
        paymentMode,
      });
      setReceipt(bill);
      toast.success(`Paybill #${bill.billNo} synced! Stock ${bill.prevStock} → ${bill.nextStock}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to generate paybill');
    }
  };

  const handleOrderStep = async (orderId: string, nextStage: 'PHARMACY_ACCEPTED' | 'PACKED_COLD_CHAIN' | 'RIDER_DISPATCHED') => {
    await mockApi.advanceOrder(orderId, nextStage);
    toast.success(`Order #${orderId} → ${nextStage.replace(/_/g, ' ')}`);
  };

  return (
    <div className="space-y-5">
      {/* Pharmacy Header Card */}
      <Card className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              className="h-9 px-3 rounded-xl text-sm font-extrabold ml-input"
              aria-label="Select pharmacy store"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.licenseNo})
                </option>
              ))}
            </select>
            <Badge tone={store.isOpen ? 'ok' : 'urgent'}>{store.isOpen ? 'Live Online' : 'Offline'}</Badge>
          </div>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            {store.address} · Last synced bill #{store.lastSyncedBill}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant={store.isOpen ? 'outline' : 'ok'} size="sm" onClick={() => toggleStoreOpen(store.id)}>
            {store.isOpen ? 'Mark Closed' : 'Go Online'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => toggleStore24x7(store.id)}>
            {store.is24x7 ? '24×7 Enabled' : 'Enable 24×7'}
          </Button>
        </div>
      </Card>

      {/* Tabs */}
      <div
        className="inline-flex p-1 rounded-2xl border overflow-x-auto no-scrollbar max-w-full"
        style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
      >
        {(
          [
            ['POS', 'POS Paybill Sync', ReceiptText],
            ['QUEUE', `Orders & Holds (${storeOrders.length + storeHolds.length})`, Truck],
            ['INVENTORY', `Live Inventory (${medicines.length})`, Package],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              background: tab === key ? 'var(--bg-surface)' : 'transparent',
              color: tab === key ? 'var(--brand)' : 'var(--text-secondary)',
              boxShadow: tab === key ? '0 1px 3px rgba(10,45,58,0.08)' : 'none',
            }}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* Tab 1: POS Paybill Generator */}
      {tab === 'POS' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-5 p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold">Auto-Stock Paybill Generator</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Every bill updates global locator stock automatically — no manual surveys.
              </p>
            </div>
            <form onSubmit={handleGenerateBill} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(['SALE', 'PURCHASE'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setBillType(t)}
                    className="h-9 rounded-xl border text-xs font-bold cursor-pointer"
                    style={{
                      background: billType === t ? 'var(--brand-soft)' : 'var(--bg-surface)',
                      color: billType === t ? 'var(--brand)' : 'var(--text-secondary)',
                      borderColor: billType === t ? 'var(--brand)' : 'var(--border-default)',
                    }}
                  >
                    {t === 'SALE' ? 'SALE (- Stock)' : 'PURCHASE (+ Stock)'}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Medicine</label>
                <select value={medBrand} onChange={(e) => setMedBrand(e.target.value)} className="w-full h-10 px-3 rounded-xl text-xs font-semibold ml-input">
                  {medicines.map((m) => (
                    <option key={m.id} value={m.brand}>
                      {m.brand} (Stock: {store.stock[m.brand] ?? 0})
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
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full h-10 px-3 rounded-xl text-sm ml-input tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Payment Mode</label>
                  <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value as PaymentMode)} className="w-full h-10 px-3 rounded-xl text-xs font-semibold ml-input">
                    {['UPI', 'Cash', 'Card', 'Insurance', 'Hospital Credit'].map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Patient / Supplier Name</label>
                <input value={partyName} onChange={(e) => setPartyName(e.target.value)} className="w-full h-10 px-3 rounded-xl text-sm ml-input" />
              </div>

              <div
                className="rounded-xl p-3 border text-xs space-y-1 tabular-nums"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
              >
                <div className="flex justify-between">
                  <span>Live Stock Preview</span>
                  <strong>{currentStock} → {previewNextStock} units</strong>
                </div>
                <div className="flex justify-between">
                  <span>GST (12%)</span>
                  <span>{formatINR(previewGst)}</span>
                </div>
                <div className="flex justify-between font-extrabold" style={{ color: 'var(--brand)' }}>
                  <span>Bill Total</span>
                  <span>{formatINR(previewSub + previewGst)}</span>
                </div>
              </div>

              <Button type="submit" className="w-full">
                Generate Paybill &amp; Sync Stock
              </Button>
            </form>
          </Card>

          <Card className="lg:col-span-7 p-5 space-y-3">
            <h2 className="text-base font-bold">Recent Synced Paybills</h2>
            <div className="space-y-2.5">
              {storeBills.map((b) => (
                <div
                  key={b.billNo}
                  className="rounded-xl p-3.5 border flex flex-wrap items-center justify-between gap-2 text-xs"
                  style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="font-mono">#{b.billNo}</strong>
                      <Badge tone={b.type === 'SALE' ? 'brand' : 'ok'}>{b.type}</Badge>
                    </div>
                    <div className="font-bold mt-0.5">{b.medicineBrand} × {b.qty}</div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {b.partyName} · {b.paymentMode} · Stock {b.prevStock} → {b.nextStock}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <strong className="tabular-nums text-sm" style={{ color: 'var(--brand)' }}>
                      {formatINR(b.total)}
                    </strong>
                    <Button variant="outline" size="sm" onClick={() => setReceipt(b)}>
                      <Printer className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Tab 2: Incoming Holds & Orders Queue */}
      {tab === 'QUEUE' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold">Incoming Orders</h2>
            {storeOrders.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>No orders assigned to this pharmacy yet.</p>
            ) : (
              storeOrders.map((o) => (
                <div key={o.id} className="rounded-xl p-4 border space-y-2.5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-mono font-bold" style={{ color: 'var(--brand)' }}>#{o.id}</span>
                    <Badge tone={o.status === 'DELIVERED' ? 'ok' : 'warn'}>{o.status.replace(/_/g, ' ')}</Badge>
                  </div>
                  <div className="text-sm font-bold">{o.medicineBrand} × {o.qty}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>To: {o.destination}</div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {o.status === 'ORDER_PLACED' && (
                      <Button size="sm" onClick={() => handleOrderStep(o.id, 'PHARMACY_ACCEPTED')}>Accept Order</Button>
                    )}
                    {o.status === 'PHARMACY_ACCEPTED' && (
                      <Button size="sm" variant="warn" onClick={() => handleOrderStep(o.id, 'PACKED_COLD_CHAIN')}>Mark Cold-Chain Packed</Button>
                    )}
                    {o.status === 'PACKED_COLD_CHAIN' && (
                      <Button size="sm" variant="ok" onClick={() => handleOrderStep(o.id, 'RIDER_DISPATCHED')}>Dispatch Rider</Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold">Active Counter Holds</h2>
            {storeHolds.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>No active holds at this store.</p>
            ) : (
              storeHolds.map((h) => (
                <div key={h.id} className="rounded-xl p-4 border flex items-center justify-between text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}>
                  <div>
                    <div className="font-mono font-bold" style={{ color: 'var(--brand)' }}>#{h.id}</div>
                    <div className="text-sm font-bold mt-0.5">{h.medicineBrand} × {h.qty}</div>
                  </div>
                  <Badge tone="warn">Hold Reserved</Badge>
                </div>
              ))
            )}
          </Card>
        </div>
      )}

      {/* Tab 3: Live Inventory Table */}
      {tab === 'INVENTORY' && (
        <Card className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold">Live Medicine Stock Ledger</h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                placeholder="Filter brand, salt or category…"
                className="w-full h-9 pl-9 pr-3 rounded-xl text-xs ml-input"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
                  <th className="py-2.5 pr-3 font-bold">Brand / Salt</th>
                  <th className="py-2.5 px-3 font-bold">Schedule</th>
                  <th className="py-2.5 px-3 font-bold">Price</th>
                  <th className="py-2.5 px-3 font-bold">Qty</th>
                  <th className="py-2.5 pl-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-default)' }}>
                {filteredInventory.map((m) => {
                  const qtyVal = store.stock[m.brand] ?? 0;
                  const low = qtyVal < 3;
                  return (
                    <tr key={m.id} className="border-b" style={{ borderColor: 'var(--border-default)' }}>
                      <td className="py-2.5 pr-3">
                        <div className="font-bold flex items-center gap-1.5">
                          {m.brand}
                          {m.coldChain && <ThermometerSnowflake className="w-3.5 h-3.5" style={{ color: 'var(--brand)' }} />}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{m.salt}</div>
                      </td>
                      <td className="py-2.5 px-3"><Badge tone={m.schedule === 'OTC' ? 'ok' : 'neutral'}>{m.schedule}</Badge></td>
                      <td className="py-2.5 px-3 tabular-nums font-semibold">{formatINR(m.price)}</td>
                      <td className="py-2.5 px-3">
                        <Badge tone={qtyVal === 0 ? 'urgent' : low ? 'warn' : 'ok'}>
                          {qtyVal === 0 ? 'OOS · 0' : low ? `Low · ${qtyVal}` : qtyVal}
                        </Badge>
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            restockMedicine(store.id, m.brand, 5);
                            toast.success(`Restocked +5 units of ${m.brand}`);
                          }}
                        >
                          +5 Restock
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Printable Tax Paybill Receipt Modal */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Tax Paybill Receipt"
        subtitle={receipt ? `#${receipt.billNo} · ${store.name} (${store.licenseNo})` : undefined}
        maxWidth="max-w-sm"
      >
        {receipt && (
          <div className="space-y-4 text-xs tabular-nums">
            <div className="space-y-1.5 border-b pb-3" style={{ borderColor: 'var(--border-default)' }}>
              <div className="flex justify-between"><span>Type</span><strong>{receipt.type}</strong></div>
              <div className="flex justify-between"><span>Party</span><strong>{receipt.partyName}</strong></div>
              <div className="flex justify-between"><span>Medicine</span><strong>{receipt.medicineBrand}</strong></div>
              <div className="flex justify-between"><span>Quantity</span><span>{receipt.qty} units</span></div>
              <div className="flex justify-between"><span>Auto-Synced Stock</span><strong>{receipt.prevStock} → {receipt.nextStock}</strong></div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(receipt.unitPrice * receipt.qty)}</span></div>
              <div className="flex justify-between"><span>GST (12%)</span><span>{formatINR(receipt.gst)}</span></div>
              <div className="border-t border-dashed pt-2 flex justify-between text-sm font-extrabold" style={{ borderColor: 'var(--border-strong)' }}>
                <span>Total ({receipt.paymentMode})</span>
                <span style={{ color: 'var(--brand)' }}>{formatINR(receipt.total)}</span>
              </div>
            </div>
            <div className="flex gap-2 no-print">
              <Button className="flex-1" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" /> Print
              </Button>
              <Button variant="outline" className="flex-1" onClick={() => setReceipt(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
