import { UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { config } from './config';

export const auth = config.authMode === 'oidc' && config.issuer && config.clientId
  ? new UserManager({
    authority: config.issuer, client_id: config.clientId, response_type: 'code',
    redirect_uri: `${config.publicOrigin}/auth/callback`,
    post_logout_redirect_uri: config.publicOrigin, scope: config.scope,
    userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    automaticSilentRenew: false, loadUserInfo: false,
  }) : null;

export async function accessToken(): Promise<string | undefined> {
  if (config.authMode === 'dev') return undefined;
  const user = await auth?.getUser();
  if (!user || user.expired) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  return user.access_token;
}
