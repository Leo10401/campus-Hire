import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ErrorBanner from '../components/ui/ErrorBanner.jsx';
import GoogleSignInButton from '../components/ui/GoogleSignInButton.jsx';

export default function LoginPage() {
  const { loginAsDemoRole, loginWithEmail, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigateAfterLogin = useCallback(
    (role) => {
      const redirectPath = location.state?.from?.pathname;
      if (redirectPath && redirectPath !== '/login') {
        navigate(redirectPath, { replace: true });
        return;
      }
      navigate(role === 'admin' ? '/admin' : '/student', { replace: true });
    },
    [location.state, navigate]
  );

  const handleDemoLogin = (role) => {
    loginAsDemoRole(role);
    navigateAfterLogin(role);
  };

  const handleGoogleSuccess = useCallback(
    async (credential) => {
      setFormError('');
      setSubmitting(true);
      try {
        const loggedInUser = await loginWithGoogle(credential);
        navigateAfterLogin(loggedInUser.role);
      } catch (err) {
        setFormError(err.message || 'Google Sign-In failed.');
      } finally {
        setSubmitting(false);
      }
    },
    [loginWithGoogle, navigateAfterLogin]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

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
      const loggedInUser = await loginWithEmail(email, password);
      navigateAfterLogin(loggedInUser.role);
    } catch (err) {
      // Fallback to Day 2 demo mode only if backend is unreachable
      if (!err.status) {
        const inferredRole = email.toLowerCase().includes('admin') ? 'admin' : 'student';
        handleDemoLogin(inferredRole);
        return;
      }
      setFormError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-5xl items-center gap-12 px-4 py-12 lg:grid-cols-12">
      {/* Left editorial panel */}
      <div className="hidden lg:col-span-5 lg:block">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#C25E2A]">
          CampusHire AI
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight font-medium text-[#141413]">
          Step into your next placement drive <span className="italic text-[#1E3A2F]">prepared.</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#5E5D58]">
          Analyze resumes against real job descriptions, rehearse technical interviews, and track
          cohort readiness in one calm workspace.
        </p>
        <div className="mt-8 space-y-3 border-t border-[#E6E4DD] pt-6 text-xs text-[#5E5D58]">
          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E3A2F]" aria-hidden="true" />
            Google OAuth + httpOnly HS256 JWT cookie authorization
          </p>
          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E3A2F]" aria-hidden="true" />
            Role-based access for Students &amp; Placement Officers
          </p>
        </div>
      </div>

      {/* Right form card */}
      <div className="mx-auto w-full max-w-md lg:col-span-7 lg:ml-auto">
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-8 shadow-[0_16px_40px_-24px_rgba(20,20,19,0.16)]">
          <h2 className="font-serif text-2xl font-medium text-[#141413]">Sign in</h2>
          <p className="mt-1 text-sm text-[#5E5D58]">
            Use your Google account or college credentials to continue.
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
              <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                aria-required="true"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#8C8A82]"
              />
              {errors.email && (
                <p id="login-email-error" role="alert" className="mt-1 text-xs font-medium text-[#C25E2A]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wide text-[#5E5D58]">
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                aria-required="true"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-xl border border-[#D4D0C5] bg-[#FBFBF9] px-3.5 py-2.5 text-sm text-[#141413] placeholder-[#8C8A82]"
              />
              {errors.password && (
                <p id="login-password-error" role="alert" className="mt-1 text-xs font-medium text-[#C25E2A]">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#1E3A2F] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152B22] disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {/* Day 2 Demo Login Shortcuts */}
          <div className="mt-6 border-t border-[#E6E4DD] pt-5">
            <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-widest text-[#8C8A82]">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleDemoLogin('student')}
                className="rounded-full border border-[#CBE2D6] bg-[#ECF5F0] px-3 py-2 text-xs font-semibold text-[#1F6E4B] transition hover:bg-[#dceee5]"
              >
                Demo as Student
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                className="rounded-full border border-[#E7C2B0] bg-[#FBF1EB] px-3 py-2 text-xs font-semibold text-[#7D3512] transition hover:bg-[#f6e3d8]"
              >
                Demo as Admin
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-[#5E5D58]">
            New to CampusHire?{' '}
            <Link to="/register" className="font-semibold text-[#1E3A2F] underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
