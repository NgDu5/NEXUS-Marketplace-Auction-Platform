// Replace these PUBLIC settings with your production identity provider settings.
window.__APP_CONFIG__ = {
  authMode: 'oidc',
  issuer: 'https://identity.example.com/realms/group04',
  clientId: 'group04-web',
  scope: 'openid profile projects.write',
  publicOrigin: 'https://app.example.com'
};
