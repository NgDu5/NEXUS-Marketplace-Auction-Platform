export interface GoogleId {
  initialize: (config: { client_id: string; callback: (response: { credential?: string }) => void; auto_select?: boolean; ux_mode?: 'popup'; cancel_on_tap_outside?: boolean }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
}
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

const SCRIPT = 'https://accounts.google.com/gsi/client?hl=vi';
let loading: Promise<GoogleId> | null = null;

/** Loads Google Identity Services once, only when somebody can actually use it. */
export function loadGoogleIdentity(): Promise<GoogleId> {
  const ready = window.google?.accounts.id;
  if (ready) return Promise.resolve(ready);
  loading ??= new Promise<GoogleId>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT; script.async = true; script.defer = true;
    script.onload = () => { const id = window.google?.accounts.id; if (id) resolve(id); else { loading = null; reject(new Error('Google Identity Services không khả dụng.')); } };
    script.onerror = () => { loading = null; script.remove(); reject(new Error('Không tải được Google.')); };
    document.head.appendChild(script);
  });
  return loading;
}
