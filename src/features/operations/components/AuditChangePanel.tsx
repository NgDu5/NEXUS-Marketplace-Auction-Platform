import type { AuditEntry } from '../types';
import { time } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

export function AuditChangePanel({ selected, copied, onCopy }: { selected: AuditEntry | undefined; copied: boolean; onCopy: () => void }) {
  return (
          <section className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-4" aria-label="Kiểm soát biến động dữ liệu">
            <div className="flex items-center justify-between gap-2"><h2 className="font-headline-md text-headline-md flex items-center gap-2"><Icon name="difference" className="text-primary" />Kiểm soát biến động dữ liệu</h2><span className="nx-chip bg-tertiary/10 text-tertiary">Bản ghi chỉ đọc</span></div>
            {selected && <>
              <div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Lý do / mô tả đã ghi</p><p className="font-body-md text-body-md mt-1 break-words">{selected.details || 'Không có mô tả cho sự kiện này.'}</p><p className="font-label-sm text-label-sm text-outline mt-2">Hành động: <span className="font-mono">{selected.action}</span> · {time(selected.occurred_at)}</p></div>
              <div className="rounded-lg bg-surface-container-lowest p-4 font-mono text-[12px] flex flex-col gap-1" data-diff><p className="font-label-sm text-label-sm uppercase text-outline mb-1 font-sans">Trước / Sau</p>
                <p className="text-error flex justify-between gap-2"><span>− state: {selected.old_state || '(không có)'}</span><span className="uppercase text-[10px]">Before</span></p>
                <p className="text-tertiary flex justify-between gap-2"><span>+ state: {selected.new_state || '(không có)'}</span><span className="uppercase text-[10px]">After</span></p>
                </div>
              <div className="flex"><button type="button" className="nx-btn-secondary h-11" onClick={onCopy}><Icon name="content_copy" className="text-[18px]" />{copied ? 'Đã sao chép' : 'Copy mã sự kiện'}</button></div>
            </>}
          </section>
  );
}
