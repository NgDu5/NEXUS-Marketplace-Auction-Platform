import './identity.css';

// Public surface of the identity feature: screens, the session contract and the pure permission helpers.
export { LoginPage } from './pages/LoginPage';
export { RegisterPage } from './pages/RegisterPage';
export { ProfilePage } from './pages/ProfilePage';
export { SellerApplicationPage } from './pages/SellerApplicationPage';
export { SupportReviewPage } from './pages/SupportReviewPage';
export { AdminUsersPage } from './pages/AdminUsersPage';
export { SessionContext, useSession, type IdentitySession } from './hooks/useSession';
export { useSessionController } from './hooks/useSessionController';
export { can, landing, routeCapability } from './model';
export type { Profile, Role } from './types';
