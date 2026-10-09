import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProjectsPage } from './ProjectsPage';
import { projectsApi } from './api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('./api', () => ({ projectsApi: { list: vi.fn(), summary: vi.fn(), create: vi.fn(), update: vi.fn() } }));

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><ProjectsPage/></QueryClientProvider>);
}

describe('ProjectsPage', () => {
  it('loads an empty workspace and creates a project', async () => {
    vi.mocked(projectsApi.list).mockResolvedValue([]);
    vi.mocked(projectsApi.summary).mockResolvedValue({ totalProjects: 0 });
    renderPage();
    await screen.findByText('Chưa có dự án nào');
    fireEvent.change(screen.getByLabelText('Tên dự án mới'), { target: { value: '  Release  ' } });
    fireEvent.click(screen.getByRole('button', { name: '+ Tạo dự án' }));
    await waitFor(() => expect(projectsApi.create).toHaveBeenCalledWith('Release'));
  });
  it('shows an actionable API error instead of an empty success state', async () => {
    vi.mocked(projectsApi.list).mockRejectedValue(new Error('API unavailable'));
    vi.mocked(projectsApi.summary).mockResolvedValue({ totalProjects: 0 });
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('API unavailable');
    expect(screen.queryByText('Chưa có dự án nào')).not.toBeInTheDocument();
  });
});
