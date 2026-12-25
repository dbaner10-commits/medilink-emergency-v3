import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, FileText, Plus, Search, ShieldCheck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { DAILY_DISPATCH_SERIES } from '../../data/seedData';
import { useMediLinkStore } from '../../store/useMediLinkStore';
import type { LicenseApplication, MedicineSchedule } from '../../types/medilink';
import { formatINR } from '../../utils/geo';
import { Badge, Button, Card, Modal } from '../../components/ui';

export default function AdminPortalPage() {
  const { stores, medicines, orders, applications, reviewApplication, addMedicine } = useMediLinkStore();
  const [inspectApp, setInspectApp] = useState<LicenseApplication | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const [newBrand, setNewBrand] = useState('');
  const [newSalt, setNewSalt] = useState('');
  const [newPrice, setNewPrice] = useState(250);
  const [newCat, setNewCat] = useState('Antibiotic');
  const [newSch, setNewSch] = useState<MedicineSchedule>('Schedule H');
  const [newCold, setNewCold] = useState(false);
  const [newIcu, setNewIcu] = useState(false);

  const stockHealthData = useMemo(
    () =>
      stores.map((s) => {
        const vals = Object.values(s.stock);
        return {
          name: s.name.split(' ')[0],
          inStock: vals.filter((v) => v >= 3).length,
          lowOrOut: vals.filter((v) => v < 3).length,
        };
      }),
    [stores]
  );

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter((m) => m.brand.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q));
  }, [catalogQuery, medicines]);

  const handleDecision = (decision: 'APPROVED' | 'REJECTED') => {
    if (!inspectApp) return;
    reviewApplication(inspectApp.id, decision, reviewNote.trim() || undefined);
    toast[decision === 'APPROVED' ? 'success' : 'info'](
      `${inspectApp.pharmacyName} marked ${decision}${decision === 'APPROVED' ? ' — added to live network!' : ''}`
    );
    setInspectApp(null);
    setReviewNote('');
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrand.trim() || !newSalt.trim()) return;
    addMedicine({
      brand: newBrand.trim(),
      salt: newSalt.trim(),
      price: Math.max(1, newPrice),
      category: newCat.trim() || 'General',
      schedule: newSch,
      coldChain: newCold,
      icuCritical: newIcu,
    });
    toast.success(`Added "${newBrand.trim()}" — immediately searchable by AI Salt-Match!`);
    setNewBrand('');
    setNewSalt('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Network KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Pharmacies', value: stores.length, color: 'var(--ok)' },
          { label: 'Pending Licenses', value: applications.filter((a) => a.status === 'PENDING').length, color: 'var(--warn)' },
          { label: 'Master Salt SKUs', value: medicines.length, color: 'var(--brand)' },
          { label: 'Total Deliveries', value: orders.length, color: 'var(--urgent)' },
        ].map((k) => (
          <Card key={k.label} className="p-4 sm:p-5">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{k.label}</div>
            <div className="text-3xl font-extrabold tabular-nums mt-1" style={{ color: k.color }}>{k.value}</div>
          </Card>
        ))}
      </div>

      {/* Recharts Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-5 space-y-3">
          <div>
            <h2 className="text-base font-bold">Daily Emergency Dispatches &amp; AI Salt Matches</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>7-day network trend</p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DAILY_DISPATCH_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="dispatches" stroke="#0A4F62" fill="#E5F1F4" strokeWidth={2} name="Dispatches" />
                <Area type="monotone" dataKey="saltMatches" stroke="#A65107" fill="#FFFAEB" strokeWidth={2} name="AI Salt Matches" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <div>
            <h2 className="text-base font-bold">Pharmacy Stock Health</h2>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Healthy SKUs (≥3 units) vs Low/Out</p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockHealthData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="inStock" fill="#117A3D" radius={[6, 6, 0, 0]} name="Healthy Stock" />
                <Bar dataKey="lowOrOut" fill="#B42318" radius={[6, 6, 0, 0]} name="Low / Out" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Form 20/21 License Verification Queue */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" style={{ color: 'var(--brand)' }} />
          <h2 className="text-base font-bold">Form 20/21 License Verification Queue</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl p-4 border space-y-3"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold">{app.pharmacyName}</h3>
                  <div className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {app.licenseNo}
                  </div>
                </div>
                <Badge tone={app.status === 'APPROVED' ? 'ok' : app.status === 'REJECTED' ? 'urgent' : 'warn'}>
                  {app.status}
                </Badge>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Owner: {app.ownerName} · {app.hours}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  setInspectApp(app);
                  setReviewNote(app.reviewNote ?? '');
                }}
              >
                <FileText className="w-3.5 h-3.5" /> Inspect Documents
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Medicine & Salt Master Catalog */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold">Medicine &amp; Salt Master Catalog ({medicines.length})</h2>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                value={catalogQuery}
                onChange={(e) => setCatalogQuery(e.target.value)}
                placeholder="Search brand or salt…"
                className="h-9 pl-9 pr-3 rounded-xl text-xs ml-input w-48 sm:w-56"
              />
            </div>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="w-3.5 h-3.5" /> Add Salt
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b sticky top-0" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
                <th className="py-2 pr-3 font-bold">Brand</th>
                <th className="py-2 px-3 font-bold">Chemical Salt</th>
                <th className="py-2 px-3 font-bold">Category</th>
                <th className="py-2 px-3 font-bold">Schedule</th>
                <th className="py-2 pl-3 font-bold text-right">MRP</th>
              </tr>
            </thead>
            <tbody>
              {filteredCatalog.map((m) => (
                <tr key={m.id} className="border-b" style={{ borderColor: 'var(--border-default)' }}>
                  <td className="py-2 pr-3 font-bold">{m.brand}</td>
                  <td className="py-2 px-3" style={{ color: 'var(--text-secondary)' }}>{m.salt}</td>
                  <td className="py-2 px-3">{m.category}</td>
                  <td className="py-2 px-3"><Badge tone={m.schedule === 'OTC' ? 'ok' : 'neutral'}>{m.schedule}</Badge></td>
                  <td className="py-2 pl-3 text-right tabular-nums font-bold">{formatINR(m.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* License Inspection Modal */}
      <Modal
        open={Boolean(inspectApp)}
        onClose={() => setInspectApp(null)}
        title="Inspect Form 20/21 Drug License"
        subtitle={inspectApp ? `${inspectApp.pharmacyName} · ${inspectApp.licenseNo}` : undefined}
      >
        {inspectApp && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl p-3.5 border space-y-1.5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}>
              <div><strong>Owner:</strong> {inspectApp.ownerName} ({inspectApp.phone})</div>
              <div><strong>Address:</strong> {inspectApp.address}</div>
              <div><strong>Form 20:</strong> <span className="font-mono">{inspectApp.form20DocUrl}</span></div>
              <div><strong>Form 21:</strong> <span className="font-mono">{inspectApp.form21DocUrl}</span></div>
            </div>
            <div>
              <label className="block font-semibold mb-1">Compliance Review Note</label>
              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                rows={3}
                placeholder="Add inspection remark or FDA registry reference…"
                className="w-full p-3 rounded-xl ml-input"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="urgent" onClick={() => handleDecision('REJECTED')}>
                <XCircle className="w-3.5 h-3.5" /> Reject
              </Button>
              <Button variant="ok" onClick={() => handleDecision('APPROVED')}>
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve &amp; Activate
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Medicine / Salt Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Brand → Salt Mapping" subtitle="New medicines appear immediately in AI Salt-Match search">
        <form onSubmit={handleAddMedicine} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Brand Name</label>
            <input required value={newBrand} onChange={(e) => setNewBrand(e.target.value)} placeholder="e.g., Augmentin Duo Syrup" className="w-full h-10 px-3 rounded-xl ml-input" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Chemical Salt</label>
            <input required value={newSalt} onChange={(e) => setNewSalt(e.target.value)} placeholder="e.g., Amoxycillin 200mg + Clavulanic Acid 28.5mg" className="w-full h-10 px-3 rounded-xl ml-input" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">MRP (₹)</label>
              <input type="number" min={1} value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value) || 1)} className="w-full h-10 px-3 rounded-xl ml-input" />
            </div>
            <div>
              <label className="block font-semibold mb-1">Schedule</label>
              <select value={newSch} onChange={(e) => setNewSch(e.target.value as MedicineSchedule)} className="w-full h-10 px-3 rounded-xl ml-input">
                <option value="OTC">OTC</option>
                <option value="Schedule H">Schedule H</option>
                <option value="Schedule H1">Schedule H1</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Category</label>
            <input value={newCat} onChange={(e) => setNewCat(e.target.value)} className="w-full h-10 px-3 rounded-xl ml-input" />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={newCold} onChange={(e) => setNewCold(e.target.checked)} /> Cold-Chain</label>
            <label className="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" checked={newIcu} onChange={(e) => setNewIcu(e.target.checked)} /> ICU Critical</label>
          </div>
          <Button type="submit" className="w-full">Save to Salt Master Catalog</Button>
        </form>
      </Modal>
    </div>
  );
}
