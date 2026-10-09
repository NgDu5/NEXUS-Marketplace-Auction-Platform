import { useEffect, useState } from 'react';
import { ProjectsPage } from '../features/projects/ProjectsPage';
import { auth } from '../shared/auth';
import { config } from '../shared/config';

// Singleton promise prevents React StrictMode from exchanging an OIDC code twice.
let initialization: Promise<boolean> | undefined;
function initialize() {
  return initialization ??= (async () => {
    if (config.authMode === 'dev') return true;
    if (!auth) return false;
    if (window.location.pathname === '/auth/callback') {
      await auth.signinRedirectCallback();
      window.history.replaceState({}, '', '/');
    }
    const user = await auth.getUser();
    return Boolean(user && !user.expired);
  })();
}

export function App() {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    initialize().then(value => { if (active) setSignedIn(value); })
      .catch(() => { if (active) setError('Không hoàn tất được đăng nhập. Vui lòng thử lại.'); })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  async function login() { try { await auth?.signinRedirect(); } catch { setError('Không kết nối được dịch vụ đăng nhập.'); } }
  async function logout() { try { await auth?.signoutRedirect(); } catch { setError('Không đăng xuất được. Vui lòng thử lại.'); } }

  return <><header><a className="brand" href="/">g04<span> / platform</span></a><div className="header-right">{config.authMode === 'dev' ? <span className="dev-badge">Môi trường phát triển</span> : signedIn && <button className="secondary" onClick={() => void logout()}>Đăng xuất</button>}</div></header>
    {error && <p className="error" role="alert">{error}</p>}
    {!ready ? <main><p role="status">Đang khởi tạo…</p></main> : signedIn ? <ProjectsPage/> : <main className="login"><p className="eyebrow">GROUP 04</p><h1>Không gian làm việc của nhóm.</h1><p>Đăng nhập để quản lý dự án.</p>{auth ? <button onClick={() => void login()}>Đăng nhập</button> : <p role="alert">Cần cấu hình dịch vụ OIDC trước khi đăng nhập.</p>}</main>}
    <footer>Group04 Platform <span>Built to grow together.</span></footer></>;
}
