export interface AppConfig {
  authMode: 'dev' | 'oidc'; issuer: string; clientId: string; scope: string; publicOrigin: string;
}
declare global { interface Window { __APP_CONFIG__?: AppConfig } }

const runtime = window.__APP_CONFIG__;
export const config: AppConfig = {
  authMode: import.meta.env.DEV && import.meta.env.VITE_DEV_AUTH_BYPASS === 'true' ? 'dev' : 'oidc',
  issuer: runtime?.issuer ?? '', clientId: runtime?.clientId ?? '',
  scope: runtime?.scope ?? 'openid profile projects.write',
  publicOrigin: runtime?.publicOrigin || window.location.origin,
};
