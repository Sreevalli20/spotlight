import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Info, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SkillSphereLogo } from '../components/Logo';
import { useApp } from '../context/AppContext';

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Please enter your full name.'),
    email: z.string().email('Please enter a valid email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: registerUser } = useApp();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = (values: RegisterValues) => {
    setErrorMsg(null);
    setLoading(true);
    window.setTimeout(() => {
      const res = registerUser(values.fullName, values.email, values.password);
      setLoading(false);
      if (res.ok) {
        navigate('/onboarding', { replace: true });
      } else {
        setErrorMsg(res.error ?? 'Could not create account.');
      }
    }, 320);
  };

  return (
    <div className="min-h-screen bg-ss-bg ss-radial-hero flex flex-col">
      <header className="px-6 py-5 max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link to="/">
          <SkillSphereLogo />
        </Link>
        <Link to="/login" className="text-sm font-medium text-ss-muted hover:text-ss-text transition-colors">
          Sign in
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md ss-card rounded-2xl p-7 sm:p-8 shadow-2xl"
        >
          <h1 className="text-2xl font-bold tracking-tight text-ss-text">Create your SkillSphere account</h1>
          <p className="mt-1.5 text-sm text-ss-muted">
            Build your skill profile, analyze gaps, and launch your personalized roadmap.
          </p>

          <div className="mt-5 p-3.5 rounded-xl bg-ss-bg-secondary border border-ss-border flex items-start gap-2.5 text-xs text-ss-muted leading-relaxed">
            <Info className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
            <span>
              Demo authentication runs locally in your browser via <code className="font-mono text-ss-text">localStorage</code> and is not intended for production security.
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="reg-name" className="block text-xs font-medium text-ss-text mb-1.5">
                Full name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Sharma"
                {...register('fullName')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text placeholder:text-ss-muted/70 focus:border-ss-purple focus:outline-none"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-rose-500">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-medium text-ss-text mb-1.5">
                Email address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="you@university.edu"
                {...register('email')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text placeholder:text-ss-muted/70 focus:border-ss-purple focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-medium text-ss-text mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  {...register('password')}
                  className="w-full px-3.5 py-2.5 pr-11 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text placeholder:text-ss-muted/70 focus:border-ss-purple focus:outline-none"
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

            <div>
              <label htmlFor="reg-confirm" className="block text-xs font-medium text-ss-text mb-1.5">
                Confirm password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                {...register('confirmPassword')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-ss-bg-secondary border border-ss-border text-sm text-ss-text placeholder:text-ss-muted/70 focus:border-ss-purple focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-500">{errors.confirmPassword.message}</p>
              )}
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ss-purple hover:bg-violet-500 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Create Account
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ss-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-violet-500 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
