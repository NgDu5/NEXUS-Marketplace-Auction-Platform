import { useEffect, useRef, useState } from 'react';
import { loadGoogleIdentity } from '../googleIdentity';
import { useProviders } from '../hooks/useProviders';

interface Props { onCredential: (credential: string) => void; disabled?: boolean }

/**
 * "Tiếp tục với Google": Google's own button, which lists the Google accounts already signed in on this device. Hidden entirely when the server has no
 * GOOGLE_CLIENT_ID or Google cannot be reached; the e-mail form is never affected. The returned ID token is verified on the server.
 */
export function GoogleSignInButton({ onCredential, disabled }: Props) {
  const { googleClientId } = useProviders();
  const slot = useRef<HTMLDivElement>(null);
  const latest = useRef(onCredential);
  const [failed, setFailed] = useState(false);
  useEffect(() => { latest.current = onCredential; });

  useEffect(() => {
    const parent = slot.current;
    if (!googleClientId || !parent) return;
    let cancelled = false;
    loadGoogleIdentity().then((id) => {
      if (cancelled) return;
      id.initialize({ client_id: googleClientId, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true, callback: (r) => { if (r.credential) latest.current(r.credential); } });
      // Google's own "outline" button: white face with the standard four-colour logo, exactly as Google publishes it.
      id.renderButton(parent, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', logo_alignment: 'left', locale: 'vi', width: Math.min(360, parent.clientWidth || 320) });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [googleClientId]);

  if (!googleClientId || failed) return null;
  return <div className="flex flex-col gap-4" data-testid="google-sign-in">
    <div className={`flex justify-center min-h-11 ${disabled ? 'pointer-events-none opacity-60' : ''}`} aria-disabled={disabled || undefined}><div ref={slot} className="w-full flex justify-center" /></div>
    <p className="-mt-2 text-center text-[11px] leading-relaxed text-white/50">Tiếp tục với Google nghĩa là bạn đồng ý <a href="#/policies/terms" target="_blank" rel="noreferrer" className="underline">Điều khoản sử dụng</a> và <a href="#/policies/privacy" target="_blank" rel="noreferrer" className="underline">Chính sách quyền riêng tư</a>.</p>
    <div className="flex items-center gap-3 text-outline font-label-sm text-label-sm" aria-hidden="true"><span className="flex-1 h-px bg-outline-variant/40" />hoặc dùng email<span className="flex-1 h-px bg-outline-variant/40" /></div>
  </div>;
}
