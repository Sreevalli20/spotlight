import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Info, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SkillSphereLogo } from '../components/Logo';
import { useApp } from '../context/AppContext';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../data/seedData';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login, loginAsDemo } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fromPath = (location.state as { from?: string } | null)?.from || '/app';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = (values: LoginFormValues) => {
    setAuthError(null);
    setLoading(true);
    window.setTimeout(() => {
      const res = login(values.email, values.password);
      setLoading(false);
      if (res.ok && res.user) {
        navigate(res.user.onboardingCompleted ? fromPath : '/onboarding', { replace: true });
      } else {
        setAuthError(res.error ?? 'Unable to sign in.');
      }
    }, 320);
  };

  const handleDemoLogin = () => {
    setLoading(true);
    window.setTimeout(() => {
      const res = loginAsDemo();
      setLoading(false);
      if (res.ok) navigate('/app', { replace: true });
    }, 240);
  };

  return (
    <div className="min-h-screen bg-ss-bg ss-radial-hero flex flex-col">
      <header className="px-6 py-5 max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link to="/">
          <SkillSphereLogo />
        </Link>
        <Link to="/register" className="text-sm font-medium text-ss-muted hover:text-ss-text transition-colors">
          Create account
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md ss-card rounded-2xl p-7 sm:p-8 shadow-2xl"
        >
          <h1 className="text-2xl font-bold tracking-tight text-ss-text">Sign in to SkillSphere</h1>
          <p className="mt-1.5 text-sm text-ss-muted">
            Continue tracking your skills, gaps, and roadmap progress.
          </p>

          <div className="mt-5 p-3.5 rounded-xl bg-ss-bg-secondary border border-ss-border flex items-start gap-2.5 text-xs text-ss-muted leading-relaxed">
            <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
            <span>
              Local frontend demo authentication (stored in browser <code className="font-mono text-ss-text">localStorage</code>), not production security.
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-ss-text mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@university.edu"
                {...register('email')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text placeholder:text-ss-muted/70 focus:border-ss-purple focus:outline-none transition-colors"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-ss-text mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register('password')}
                  className="w-full px-3.5 py-2.5 pr-11 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text placeholder:text-ss-muted/70 focus:border-ss-purple focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-ss-muted hover:text-ss-text cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
              )}
            </div>

            {authError && (
              <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Sign In
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-ss-muted">
            <span className="h-px flex-1 bg-ss-border" />
            <span>or explore immediately</span>
            <span className="h-px flex-1 bg-ss-border" />
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl ss-elevated hover:border-ss-muted/40 text-sm font-semibold text-ss-text transition-colors cursor-pointer"
          >
            Continue with Demo Account
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="mt-3 text-[11px] text-center text-ss-muted font-mono">
            {DEMO_EMAIL} · {DEMO_PASSWORD}
          </p>

          <p className="mt-6 text-center text-sm text-ss-muted">
            New to SkillSphere?{' '}
            <Link to="/register" className="text-violet-500 hover:underline font-medium">
              Create an account
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
