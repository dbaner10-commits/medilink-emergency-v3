import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Eye, EyeOff, Lock, ShieldCheck, Store, User } from 'lucide-react';
import { toast } from 'sonner';
import { DEMO_USERS } from '../../data/seedData';
import { useAuthStore } from '../../store/useAuthStore';
import type { UserRole } from '../../types/medilink';
import { Button, Card } from '../../components/ui';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const ROLE_CARDS: { role: UserRole; label: string; desc: string; home: string; Icon: typeof User }[] = [
  { role: 'USER', label: 'Patient / User', desc: 'Locator, AI salt alternatives & delivery', home: '/search', Icon: User },
  { role: 'HOSPITAL', label: 'Hospital / Clinic ER', desc: 'STAT ward requests & credit ledger', home: '/hospital', Icon: Building2 },
  { role: 'PHARMACY', label: 'Pharmacy Owner', desc: 'POS paybills, packing & dispatch', home: '/pharmacy', Icon: Store },
  { role: 'ADMIN', label: 'System Admin', desc: 'Form 20/21 audit & analytics', home: '/admin', Icon: ShieldCheck },
];

export default function LoginPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { signIn } = useAuthStore();
  const initialRoleParam = (params.get('role') || 'USER').toUpperCase() as UserRole;
  const initialRole: UserRole = ROLE_CARDS.some((r) => r.role === initialRoleParam) ? initialRoleParam : 'USER';
  const redirectPath = params.get('redirect') || '';

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [showPass, setShowPass] = useState(false);

  const demoForRole = (r: UserRole) => DEMO_USERS.find((u) => u.role === r) ?? DEMO_USERS[0];

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: demoForRole(initialRole).email,
      password: demoForRole(initialRole).password,
    },
  });

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    const demo = demoForRole(role);
    setValue('email', demo.email, { shouldValidate: true });
    setValue('password', demo.password, { shouldValidate: true });
  };

  const onSubmit = (values: LoginFormValues) => {
    const signed = signIn(values.email, values.password, selectedRole);
    if (!signed) {
      toast.error('Invalid demo credentials. Pick a role card on the left to auto-fill.');
      return;
    }
    toast.success(`Signed in as ${signed.name} (${signed.role})`);
    const target = redirectPath || ROLE_CARDS.find((r) => r.role === signed.role)?.home || '/';
    navigate(target, { replace: true });
  };

  const activeMeta = ROLE_CARDS.find((r) => r.role === selectedRole) ?? ROLE_CARDS[0];

  return (
    <div className="max-w-5xl mx-auto py-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <Card className="lg:col-span-5 overflow-hidden flex flex-col">
          <div className="relative h-44 overflow-hidden">
            <img
              src={`${import.meta.env.BASE_URL}images/medilink-pharmacy.jpg`}
              alt="Modern 24x7 hospital pharmacy"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div
              className="absolute inset-0 p-5 flex flex-col justify-end"
              style={{ background: 'linear-gradient(180deg, rgba(6,24,32,0.12) 0%, rgba(6,24,32,0.82) 100%)' }}
            >
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/90">
                <Lock className="w-3.5 h-3.5" /> RBAC Demo Access
              </span>
              <h1 className="text-2xl font-extrabold text-white mt-0.5">MediLink Sign In</h1>
            </div>
          </div>

          <div className="p-5 space-y-2.5 flex-1">
            <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              One-click demo personas:
            </div>
            {ROLE_CARDS.map(({ role, label, desc, Icon }) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleSelectRole(role)}
                  className="w-full text-left p-3 rounded-xl border flex items-start gap-3 transition-all cursor-pointer"
                  style={{
                    background: active ? 'var(--brand-soft)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--brand)' : 'var(--border-default)',
                  }}
                >
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: active ? 'var(--brand)' : 'var(--bg-subtle)',
                      color: active ? 'var(--brand-fg)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{label}</span>
                    <span className="block text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      {desc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
          <div className="mb-6 pb-4 border-b" style={{ borderColor: 'var(--border-default)' }}>
            <h2 className="text-xl font-extrabold">{activeMeta.label} Sign In</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Validated with <code className="font-mono">react-hook-form</code> + <code className="font-mono">zod</code>. Session persists in localStorage.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="w-full h-11 px-3.5 rounded-xl text-sm ml-input"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-[11px] font-semibold mt-1" style={{ color: 'var(--urgent)' }}>
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" htmlFor="login-password">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="w-full h-11 pl-3.5 pr-11 rounded-xl text-sm ml-input"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] font-semibold mt-1" style={{ color: 'var(--urgent)' }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full mt-2" disabled={isSubmitting}>
              Continue to {activeMeta.label} Workspace
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
