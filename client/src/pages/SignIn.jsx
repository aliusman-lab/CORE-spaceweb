import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Check your email and password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-md surface-card rounded-lg p-6 sm:p-8">
        <h1 className="font-display text-2xl text-[#f5f5f4]">Sign in to CORE</h1>
        <p className="font-body mt-2 text-sm text-[#a1a1aa]">
          Access your saved missions, favourite discoveries, and badges.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-md border border-[#f5f5f4]/40 bg-[#f5f5f4]/10 px-4 py-3 font-ui text-sm text-[#d4d4d8]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="signin-email" className="block font-ui text-sm text-[#f5f5f4]">
              Email
            </label>
            <input
              id="signin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full liquid-pill bg-black px-3.5 py-2.5 font-ui text-sm text-[#f5f5f4] placeholder:text-[#6b6b76] focus:border-[#f5f5f4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="signin-password" className="block font-ui text-sm text-[#f5f5f4]">
              Password
            </label>
            <input
              id="signin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1.5 w-full liquid-pill bg-black px-3.5 py-2.5 font-ui text-sm text-[#f5f5f4] placeholder:text-[#6b6b76] focus:border-[#f5f5f4] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] w-full rounded-md liquid-pill-primary px-4 py-2.5 font-ui text-sm font-medium transition-colors hover:bg-[#d4d4d8] disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 font-ui text-sm text-[#a1a1aa]">
          New to CORE?{' '}
          <Link to="/sign-up" className="text-[#f5f5f4] hover:text-[#d4d4d8]">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
