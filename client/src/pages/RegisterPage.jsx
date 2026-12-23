import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';
import GoogleSignInButton from '../components/ui/GoogleSignInButton.jsx';

export default function RegisterPage() {
  const { loginAsDemoRole, registerAccount, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSuccess = useCallback(
    async (credential) => {
      setFormError('');
      setSubmitting(true);
      try {
        const user = await loginWithGoogle(credential);
        navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true });
      } catch (err) {
        setFormError(err.message || 'Google Sign-In failed.');
      } finally {
        setSubmitting(false);
      }
    },
    [loginWithGoogle, navigate]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await registerAccount({ name, email, password });
      navigate(user.role === 'admin' ? '/admin' : '/student', { replace: true });
    } catch (err) {
      if (!err.status) {
        loginAsDemoRole(role);
        navigate(role === 'admin' ? '/admin' : '/student', { replace: true });
        return;
      }
      setFormError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#E6E4DD] bg-white p-8 shadow-[0_16px_40px_-24px_rgba(20,20,19,0.16)]">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#C25E2A]">
          Onboarding
        </p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#141413]">
          Create an account
        </h1>
        <p className="mt-1 text-sm text-[#5E5D58]">
          Start tracking your placement readiness today.
        </p>

        <ErrorBanner message={formError} className="mt-4" />

        <div className="mt-5">
          <GoogleSignInButton
            onSuccess={handleGoogleSuccess}
            onError={(msg) => setFormError(msg)}
          />
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E6E4DD]" />
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8C8A82]">
            or
          </span>
          <div className="h-px flex-1 bg-[#E6E4DD]" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
              Full name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'register-name-error' : undefined}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#8C8A82]"
            />
            {errors.name && (
              <p id="register-name-error" role="alert" className="mt-1 text-xs font-medium text-[#C25E2A]">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="register-email" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
              Email address
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu"
              className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#8C8A82]"
            />
            {errors.email && (
              <p id="register-email-error" role="alert" className="mt-1 text-xs font-medium text-[#C25E2A]">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="register-password" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              aria-required="true"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'register-password-error' : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#8C8A82]"
            />
            {errors.password && (
              <p id="register-password-error" role="alert" className="mt-1 text-xs font-medium text-[#C25E2A]">
                {errors.password}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="register-role" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
              Demo preview role
            </label>
            <select
              id="register-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#141413]"
            >
              <option value="student">Student</option>
              <option value="admin">Admin (Placement Officer)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#1E3A2F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22] disabled:opacity-50"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E6E4DD] pt-5">
          <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-widest text-[#8C8A82]">
            Quick Demo Access
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                loginAsDemoRole('student');
                navigate('/student', { replace: true });
              }}
              className="rounded-full border border-[#CBE2D6] bg-[#ECF5F0] px-3 py-2 text-xs font-semibold text-[#1F6E4B] transition hover:bg-[#dceee5]"
            >
              Demo as Student
            </button>
            <button
              type="button"
              onClick={() => {
                loginAsDemoRole('admin');
                navigate('/admin', { replace: true });
              }}
              className="rounded-full border border-[#E7C2B0] bg-[#FBF1EB] px-3 py-2 text-xs font-semibold text-[#7D3512] transition hover:bg-[#f6e3d8]"
            >
              Demo as Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#5E5D58]">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#1E3A2F] underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
