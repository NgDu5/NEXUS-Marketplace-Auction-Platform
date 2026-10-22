import { AppProviders } from './providers/AppProviders';
import { AppRoutes } from './routes';

export function App() {
  return <AppProviders><AppRoutes><main className="container">
    <p className="eyebrow">NEXUS · NHÓM 04</p>
    <h1>Sàn thương mại điện tử và đấu giá</h1>
    <p>Ứng dụng đang được phát triển. Các chức năng sẽ được bổ sung trong các phiên bản tiếp theo.</p>
  </main></AppRoutes></AppProviders>;
}
