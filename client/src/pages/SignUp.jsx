import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-md surface-card rounded-lg p-6 sm:p-8">
        <h1 className="font-display text-2xl text-[#f5f5f4]">Create CORE account</h1>
        <p className="font-body mt-2 text-sm text-[#a1a1aa]">
          Save virtual missions, bookmark NASA discoveries, and track your progress.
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
            <label htmlFor="signup-name" className="block font-ui text-sm text-[#f5f5f4]">
              Name
            </label>
            <input
              id="signup-name"
              type="text"
              required
              minLength={2}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1.5 w-full liquid-pill bg-black px-3.5 py-2.5 font-ui text-sm text-[#f5f5f4] placeholder:text-[#6b6b76] focus:border-[#f5f5f4] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="block font-ui text-sm text-[#f5f5f4]">
              Email
            </label>
            <input
              id="signup-email"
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
            <label htmlFor="signup-password" className="block font-ui text-sm text-[#f5f5f4]">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="mt-1.5 w-full liquid-pill bg-black px-3.5 py-2.5 font-ui text-sm text-[#f5f5f4] placeholder:text-[#6b6b76] focus:border-[#f5f5f4] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] w-full rounded-md liquid-pill-primary px-4 py-2.5 font-ui text-sm font-medium transition-colors hover:bg-[#d4d4d8] disabled:opacity-50"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 font-ui text-sm text-[#a1a1aa]">
          Already have an account?{' '}
          <Link to="/sign-in" className="text-[#f5f5f4] hover:text-[#d4d4d8]">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
