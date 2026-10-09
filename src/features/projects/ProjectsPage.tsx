import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { projectsApi, type Project } from './api';

const labels = { ACTIVE: 'Đang thực hiện', COMPLETED: 'Hoàn thành', ARCHIVED: 'Lưu trữ' };

export function ProjectsPage() {
  const [name, setName] = useState('');
  const [page, setPage] = useState(0);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['projects', page],
    queryFn: async () => {
      const [items, summary] = await Promise.all([projectsApi.list(page), projectsApi.summary()]);
      return { items, total: summary.totalProjects };
    },
  });
  const createMutation = useMutation({
    mutationFn: (projectName: string) => projectsApi.create(projectName),
    onSuccess: () => client.invalidateQueries({ queryKey: ['projects'] }),
  });
  const updateMutation = useMutation({
    mutationFn: ({ project, status }: { project: Project; status: Project['status'] }) => projectsApi.update(project, status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['projects'] }),
  });
  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const loading = query.isPending;
  const busy = createMutation.isPending || updateMutation.isPending;
  const error = (query.error ?? createMutation.error ?? updateMutation.error)?.message;
  const load = () => query.refetch();

  async function create(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || busy) return;
    updateMutation.reset();
    try { await createMutation.mutateAsync(name.trim()); setName(''); }
    catch { /* The mutation error is rendered below. */ }
  }

  async function update(project: Project, status: Project['status']) {
    createMutation.reset();
    try { await updateMutation.mutateAsync({ project, status }); }
    catch { /* The mutation error is rendered below. */ }
  }

  return <main>
    <section className="intro"><p className="eyebrow">WORKSPACE / PROJECTS</p><h1>Từ ý tưởng đến hoàn thành.</h1><p>Một nơi để quản lý những gì nhóm đang xây dựng.</p></section>
    <section className="panel" aria-labelledby="projects-heading">
      <div className="panel-heading"><div><h2 id="projects-heading">Dự án của nhóm</h2><p>{total} dự án trong workspace</p></div><button type="button" className="secondary" onClick={() => void load()} disabled={loading || busy}>Làm mới</button></div>
      <form onSubmit={event => void create(event)}><label htmlFor="project-name">Tên dự án mới</label><div className="form-row"><input id="project-name" value={name} onChange={e => setName(e.target.value)} maxLength={120} placeholder="Ví dụ: Nền tảng quản lý đào tạo" required disabled={busy}/><button disabled={busy || !name.trim()}>{busy ? 'Đang lưu…' : '+ Tạo dự án'}</button></div></form>
      {error && <div className="error" role="alert">{error}</div>}
      {loading ? <p role="status">Đang tải dữ liệu…</p> : query.isError ? null : items.length === 0 ? <div className="empty"><h3>Chưa có dự án nào</h3><p>Tạo dự án đầu tiên để bắt đầu.</p></div> : <ul className="project-list">{items.map(project => <li key={project.id}><div><h3>{project.name}</h3><p>{new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date(project.createdAt))}</p></div><label className="status-label"><span className="sr-only">Trạng thái {project.name}</span><select aria-label={`Trạng thái ${project.name}`} value={project.status} disabled={busy} onChange={e => void update(project, e.target.value as Project['status'])}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></li>)}</ul>}
      <nav className="pagination" aria-label="Phân trang"><button className="secondary" disabled={page === 0 || loading || busy} onClick={() => setPage(page - 1)}>Trước</button><span>Trang {page + 1}</span><button className="secondary" disabled={(page + 1) * 20 >= total || loading || busy} onClick={() => setPage(page + 1)}>Sau</button></nav>
    </section>
  </main>;
}
