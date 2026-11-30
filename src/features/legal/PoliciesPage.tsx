import { LEGAL_DOCUMENTS, LEGAL_EFFECTIVE, LEGAL_VERSION, legalDocument, type LegalSection } from './content';
import { Icon } from '../../shared/ui/Icon';
import { Link } from '../../shared/ui/Link';

function Section({ s }: { s: LegalSection }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-headline-sm text-headline-sm text-on-surface">{s.heading}</h2>
      {s.table && (
        <div className="overflow-x-auto rounded-lg border border-outline-variant/40">
          <table className="w-full min-w-[28rem] text-left font-body-sm text-body-sm">
            <thead className="bg-surface-container text-on-surface"><tr>{s.table.head.map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{s.table.rows.map((row) => <tr key={row[0]} className="border-t border-outline-variant/30">{row.map((cell, i) => <td key={i} className="px-3 py-2 align-top text-on-surface-variant">{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {s.list && <ul className="list-disc space-y-2 pl-5 font-body-md text-body-md text-on-surface-variant">{s.list.map((item) => <li key={item}>{item}</li>)}</ul>}
      {s.text?.map((t) => <p key={t} className="font-body-md text-body-md text-on-surface-variant">{t}</p>)}
    </section>
  );
}

/** The public policy centre: every document, and one open at a time. */
export function PoliciesPage({ slug }: { slug?: string }) {
  const open = slug ? legalDocument(slug) : undefined;
  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 px-4 pb-20 pt-6 sm:px-6">
      <header className="flex flex-col gap-2">
        <h1 className="font-headline-lg text-headline-lg text-on-surface">Chính sách và quy định</h1>
        <p className="max-w-2xl font-body-md text-body-md text-on-surface-variant">Phiên bản {LEGAL_VERSION}, hiệu lực từ {LEGAL_EFFECTIVE}. Áp dụng cho mọi người dùng sàn NEXUS.</p>
      </header>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <nav aria-label="Danh sách văn bản" className="lg:col-span-4">
          <ul className="flex flex-col gap-2">
            {LEGAL_DOCUMENTS.map((d) => (
              <li key={d.slug}>
                <Link to={'policies/' + d.slug} className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${open?.slug === d.slug ? 'border-primary bg-surface-container-high' : 'border-outline-variant/40 bg-surface-container-low hover:border-primary/60'}`}>
                  <Icon name={d.icon} className="text-[22px] text-primary" />
                  <span className="min-w-0">
                    <span className="block font-label-lg text-label-lg text-on-surface">{d.title}</span>
                    <span className="block font-body-sm text-body-sm text-on-surface-variant">{d.summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="flex flex-col gap-6 rounded-2xl border border-outline-variant/40 bg-surface-container-low p-5 sm:p-8 lg:col-span-8" data-testid="policy-document">
          {open ? (
            <>
              <div>
                <h2 className="font-headline-md text-headline-md text-primary">{open.title}</h2>
                <p className="mt-1 font-body-sm text-body-sm text-outline">Phiên bản {LEGAL_VERSION} · hiệu lực {LEGAL_EFFECTIVE}</p>
              </div>
              {open.sections.map((s) => <Section key={s.heading} s={s} />)}
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <h2 className="font-headline-md text-headline-md text-primary">Chọn một văn bản để đọc</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Trước khi đăng ký, hãy đọc Điều khoản sử dụng và Chính sách quyền riêng tư. Trước khi đặt giá, hãy đọc Quy chế đấu giá.</p>
              {slug && <p role="status" className="font-body-md text-body-md text-error">Không tìm thấy văn bản “{slug}”.</p>}
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
