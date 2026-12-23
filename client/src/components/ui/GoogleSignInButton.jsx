import { useEffect, useRef, useState } from 'react';

/**
 * Renders Google Identity Services Sign-In button when VITE_GOOGLE_CLIENT_ID
 * is configured, or a fallback button with setup guidance.
 */
export default function GoogleSignInButton({ onSuccess, onError }) {
  const buttonRef = useRef(null);
  const [setupNotice, setSetupNotice] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const [gsiReady, setGsiReady] = useState(false);

  useEffect(() => {
    if (!clientId) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return false;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) {
            onSuccess?.(response.credential);
          } else {
            onError?.('Google sign-in did not return a credential.');
          }
        },
      });

      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: 360,
        text: 'continue_with',
      });
      setGsiReady(true);
      return true;
    };

    if (initGoogle()) return;

    const timer = setInterval(() => {
      if (initGoogle()) clearInterval(timer);
    }, 300);

    return () => clearInterval(timer);
  }, [clientId, onSuccess, onError]);

  if (clientId) {
    return (
      <div className="space-y-2">
        <div
          ref={buttonRef}
          className="flex min-h-[42px] w-full items-center justify-center"
        />
        {!gsiReady && (
          <p className="text-center text-xs text-[#8C8A82]">
            Loading Google Sign-In...
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setSetupNotice((prev) => !prev)}
        className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#D4D0C5] bg-white px-4 py-2.5 text-sm font-semibold text-[#141413] transition hover:bg-[#F4F2EC]"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      {setupNotice && (
        <p
          role="status"
          className="rounded-xl border border-[#E7C2B0] bg-[#FBF1EB] px-3 py-2 text-[11px] leading-relaxed text-[#7D3512]"
        >
          Set <code className="font-mono font-semibold">VITE_GOOGLE_CLIENT_ID</code> in{' '}
          <code className="font-mono">client/.env</code> and{' '}
          <code className="font-mono font-semibold">GOOGLE_CLIENT_ID</code> in{' '}
          <code className="font-mono">server/.env</code> to enable live Google OAuth.
        </p>
      )}
    </div>
  );
}
